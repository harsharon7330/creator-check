import { Hono, type Context, type Next } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { FACT_KINDS, PLATFORMS, SOURCE_KINDS, type AppEnv } from '../env';
import { audit } from '../lib/audit';
import { createSession, destroySession, hashPassword, readSession, SESSION_COOKIE, SESSION_TTL, verifyPassword } from '../lib/auth';
import { bumpCache } from '../lib/cache';
import { loadCreator } from '../lib/creators';
import { runSebiImportSlice } from '../lib/sebi';
import { clampText, clientKey, isHttpUrl, isIsoDate, normalizeName, sha256Hex, slugify } from '../lib/util';

const admin = new Hono<AppEnv>();
const bad = (c: Context<AppEnv>, msg: string, status: 400 | 403 | 404 | 409 = 400) => c.json({ error: msg }, status);

// CSRF: state-changing admin calls must come from our own pages (custom header + same origin).
admin.use('*', async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    if (c.req.header('X-CC-Admin') !== '1') return bad(c, 'Missing admin header', 403);
    const origin = c.req.header('Origin');
    if (origin && new URL(origin).host !== new URL(c.req.url).host) return bad(c, 'Cross-origin request blocked', 403);
  }
  await next();
});

// First-run setup: only works while there are no admins, and needs the one-time setup code.
admin.get('/setup-status', async (c) => {
  const n = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM admins`).first<{ n: number }>();
  return c.json({ needsSetup: (n?.n ?? 0) === 0 });
});

admin.post('/setup', async (c) => {
  const key = await clientKey(c.req.raw, c.env.IP_HASH_SALT);
  if (!(await c.env.RL_LOGIN.limit({ key: `login:${key}` })).success) return c.json({ error: 'Too many attempts. Wait a minute.' }, 429);
  const n = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM admins`).first<{ n: number }>();
  if ((n?.n ?? 0) > 0) return bad(c, 'Setup is already done. Sign in instead.', 409);
  const b = await c.req.json<any>().catch(() => ({}));
  const row = await c.env.DB.prepare(`SELECT value FROM settings WHERE key = 'setup_code_hash'`).first<{ value: string }>();
  if (!row || typeof b.code !== 'string' || (await sha256Hex(b.code.trim())) !== row.value) return bad(c, 'That setup code is not right.', 403);
  const email = clampText(b.email, 200).toLowerCase();
  const name = clampText(b.name, 100);
  const password = typeof b.password === 'string' ? b.password : '';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) return bad(c, 'Add your name and a valid email.');
  if (password.length < 12) return bad(c, 'Use a password of at least 12 characters.');
  const r = await c.env.DB.prepare(`INSERT INTO admins (email, name, password_hash, role) VALUES (?1, ?2, ?3, 'admin') RETURNING id`)
    .bind(email, name, await hashPassword(password)).first<{ id: number }>();
  await c.env.DB.batch([
    c.env.DB.prepare(`DELETE FROM settings WHERE key = 'setup_code_hash'`),
    audit(c.env.DB, r!.id, 'setup', 'admin', r!.id, null, { email, name, role: 'admin' }),
  ]);
  return c.json({ ok: true }, 201);
});

admin.post('/login', async (c) => {
  const key = await clientKey(c.req.raw, c.env.IP_HASH_SALT);
  if (!(await c.env.RL_LOGIN.limit({ key: `login:${key}` })).success) return c.json({ error: 'Too many attempts. Wait a minute.' }, 429);
  const body = await c.req.json<any>().catch(() => ({}));
  const email = clampText(body.email, 200).toLowerCase();
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
  const row = await c.env.DB.prepare(`SELECT * FROM admins WHERE email = ?1 AND active = 1`).bind(email).first<any>();
  // Always run a hash so timing does not reveal whether the email exists.
  const ok = row ? await verifyPassword(password, row.password_hash) : (await hashPassword(password), false);
  if (!ok) {
    await audit(c.env.DB, null, 'login_failed', 'admin', email, null, null).run();
    return c.json({ error: 'Email or password is wrong.' }, 401);
  }
  const token = await createSession(c.env.CACHE, { adminId: row.id, email: row.email, name: row.name, role: row.role });
  setCookie(c, SESSION_COOKIE, token, { path: '/', httpOnly: true, secure: true, sameSite: 'Strict', maxAge: SESSION_TTL });
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE admins SET last_login = datetime('now') WHERE id = ?1`).bind(row.id),
    audit(c.env.DB, row.id, 'login', 'admin', row.id, null, null),
  ]);
  return c.json({ ok: true, name: row.name, role: row.role });
});

// Everything below needs a session.
admin.use('*', async (c: Context<AppEnv>, next: Next) => {
  const s = await readSession(c.env.CACHE, getCookie(c, SESSION_COOKIE));
  if (!s) return c.json({ error: 'Please sign in.' }, 401);
  c.set('admin', s);
  await next();
});

const me = (c: Context<AppEnv>) => c.get('admin')!;

admin.post('/logout', async (c) => {
  await destroySession(c.env.CACHE, getCookie(c, SESSION_COOKIE));
  deleteCookie(c, SESSION_COOKIE, { path: '/', secure: true });
  return c.json({ ok: true });
});

admin.get('/me', (c) => c.json(me(c)));

admin.get('/stats', async (c) => {
  const db = c.env.DB;
  const [s, k, cr, reg, imp] = await db.batch([
    db.prepare(`SELECT COUNT(*) AS n FROM suggestions WHERE status = 'new'`),
    db.prepare(`SELECT COUNT(*) AS n FROM corrections WHERE status IN ('new','in_review')`),
    db.prepare(`SELECT status, COUNT(*) AS n FROM creators GROUP BY status`),
    db.prepare(`SELECT type, COUNT(*) AS n FROM sebi_registry WHERE active = 1 GROUP BY type`),
    db.prepare(`SELECT * FROM import_runs ORDER BY id DESC LIMIT 1`),
  ]);
  return c.json({
    newSuggestions: (s.results[0] as any).n,
    openCorrections: (k.results[0] as any).n,
    creators: cr.results,
    registry: reg.results,
    lastImport: imp.results[0] ?? null,
  });
});

// ---------- Suggestions ----------
admin.get('/suggestions', async (c) => {
  const status = c.req.query('status') ?? 'new';
  const rows = await c.env.DB.prepare(
    `SELECT s.*, a.name AS reviewer FROM suggestions s LEFT JOIN admins a ON a.id = s.reviewed_by
     WHERE (?1 = 'all' OR s.status = ?1) ORDER BY s.id DESC LIMIT 200`,
  ).bind(status).all();
  return c.json({ items: rows.results });
});

admin.post('/suggestions/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json<any>().catch(() => ({}));
  if (!['new', 'accepted', 'rejected'].includes(body.status)) return bad(c, 'Status must be new, accepted or rejected.');
  const before = await c.env.DB.prepare(`SELECT * FROM suggestions WHERE id = ?1`).bind(id).first();
  if (!before) return bad(c, 'Not found', 404);
  const note = clampText(body.reviewer_note, 1000) || null;
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE suggestions SET status = ?1, reviewer_note = ?2, reviewed_by = ?3, reviewed_at = datetime('now') WHERE id = ?4`).bind(body.status, note, me(c).adminId, id),
    audit(c.env.DB, me(c).adminId, 'review', 'suggestion', id, before, { status: body.status, reviewer_note: note }),
  ]);
  return c.json({ ok: true });
});

// ---------- Corrections and takedowns ----------
admin.get('/corrections', async (c) => {
  const status = c.req.query('status') ?? 'open';
  const rows = await c.env.DB.prepare(
    `SELECT k.*, cr.slug AS creator_slug, cr.name AS creator_display, a.name AS reviewer
     FROM corrections k LEFT JOIN creators cr ON cr.id = k.creator_id LEFT JOIN admins a ON a.id = k.reviewed_by
     WHERE (?1 = 'all' OR (?1 = 'open' AND k.status IN ('new','in_review')) OR k.status = ?1)
     ORDER BY k.id DESC LIMIT 200`,
  ).bind(status).all();
  return c.json({ items: rows.results });
});

admin.post('/corrections/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json<any>().catch(() => ({}));
  if (!['new', 'in_review', 'resolved', 'rejected'].includes(body.status)) return bad(c, 'Unknown status.');
  const before = await c.env.DB.prepare(`SELECT * FROM corrections WHERE id = ?1`).bind(id).first();
  if (!before) return bad(c, 'Not found', 404);
  const resolution = clampText(body.resolution, 2000) || null;
  if ((body.status === 'resolved' || body.status === 'rejected') && !resolution) return bad(c, 'Write what you did, so there is a record.');
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE corrections SET status = ?1, resolution = ?2, reviewed_by = ?3, reviewed_at = datetime('now') WHERE id = ?4`).bind(body.status, resolution, me(c).adminId, id),
    audit(c.env.DB, me(c).adminId, 'review', 'correction', id, before, { status: body.status, resolution }),
  ]);
  return c.json({ ok: true });
});

admin.get('/uploads/*', async (c) => {
  const key = decodeURIComponent(new URL(c.req.url).pathname.replace(/^\/api\/admin\/uploads\//, ''));
  if (!/^corrections\/[0-9-]+\/[0-9a-f-]+\.(png|jpg|webp)$/.test(key)) return bad(c, 'Not found', 404);
  const obj = c.env.UPLOADS ? await c.env.UPLOADS.get(key) : null;
  if (!obj) return bad(c, 'Not found', 404);
  return new Response(obj.body, {
    headers: { 'Content-Type': obj.httpMetadata?.contentType ?? 'application/octet-stream', 'Cache-Control': 'private, no-store', 'Content-Disposition': 'inline' },
  });
});

// ---------- Creators ----------
admin.get('/creators', async (c) => {
  const rows = await c.env.DB.prepare(
    `SELECT c.id, c.slug, c.name, c.status, c.is_sample, c.sebi_reg_no, c.updated_at,
            (SELECT COUNT(*) FROM facts f WHERE f.creator_id = c.id AND f.status = 'published') AS facts
     FROM creators c ORDER BY c.updated_at DESC LIMIT 500`,
  ).all();
  return c.json({ items: rows.results });
});

admin.get('/creators/:slug', async (c) => {
  const slug = c.req.param('slug');
  const row = await c.env.DB.prepare(`SELECT * FROM creators WHERE slug = ?1`).bind(slug).first<any>();
  if (!row) return bad(c, 'Not found', 404);
  const [handles, facts] = await c.env.DB.batch([
    c.env.DB.prepare(`SELECT platform, handle FROM creator_handles WHERE creator_id = ?1 ORDER BY id`).bind(row.id),
    c.env.DB.prepare(`SELECT f.*, s.title AS source_title FROM facts f JOIN sources s ON s.id = f.source_id WHERE f.creator_id = ?1`).bind(row.id),
  ]);
  return c.json({ creator: row, handles: handles.results, facts: facts.results });
});

function readCreatorBody(body: any): { error?: string; value?: any } {
  const name = clampText(body.name, 200);
  if (name.length < 2) return { error: 'Name is required.' };
  const status = ['draft', 'published', 'hidden'].includes(body.status) ? body.status : 'draft';
  const reg = clampText(body.sebi_reg_no, 20).toUpperCase() || null;
  if (reg && !/^IN[AH]\d{9}$/.test(reg)) return { error: 'SEBI registration numbers look like INA000012345 or INH000012345.' };
  const handles: { platform: string; handle: string }[] = [];
  for (const h of Array.isArray(body.handles) ? body.handles.slice(0, 12) : []) {
    const platform = (PLATFORMS as readonly string[]).includes(h?.platform) ? h.platform : null;
    const handle = clampText(h?.handle, 80).replace(/^@/, '').toLowerCase();
    if (!platform || !handle) continue;
    if (!/^[a-z0-9._-]{1,80}$/.test(handle)) return { error: `Handle "${handle}" has characters we can't search for.` };
    handles.push({ platform, handle });
  }
  return {
    value: {
      name,
      name_hi: clampText(body.name_hi, 200) || null,
      slug: slugify(clampText(body.slug, 60) || name),
      followers: clampText(body.followers, 20) || null,
      sebi_reg_no: reg,
      is_sample: body.is_sample ? 1 : 0,
      status,
      handles,
    },
  };
}

async function publishCheck(db: D1Database, creatorId: number, status: string): Promise<string | null> {
  if (status !== 'published') return null;
  const n = await db.prepare(`SELECT COUNT(*) AS n FROM facts WHERE creator_id = ?1 AND status = 'published'`).bind(creatorId).first<{ n: number }>();
  return (n?.n ?? 0) < 1 ? 'Add at least one sourced fact before publishing.' : null;
}

admin.post('/creators', async (c) => {
  const { error, value: v } = readCreatorBody(await c.req.json<any>().catch(() => ({})));
  if (error) return bad(c, error);
  if (v.status === 'published') return bad(c, 'Save as a draft first, add sourced facts, then publish.');
  const exists = await c.env.DB.prepare(`SELECT 1 FROM creators WHERE slug = ?1`).bind(v.slug).first();
  if (exists) return bad(c, 'Another creator already uses that slug. Change the slug.', 409);
  const res = await c.env.DB.prepare(
    `INSERT INTO creators (slug, name, name_hi, followers, sebi_reg_no, is_sample, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) RETURNING id`,
  ).bind(v.slug, v.name, v.name_hi, v.followers, v.sebi_reg_no, v.is_sample, v.status).first<{ id: number }>();
  const id = res!.id;
  try {
    await c.env.DB.batch([
      ...v.handles.map((h: any) => c.env.DB.prepare(`INSERT INTO creator_handles (creator_id, platform, handle) VALUES (?1, ?2, ?3)`).bind(id, h.platform, h.handle)),
      audit(c.env.DB, me(c).adminId, 'create', 'creator', id, null, v),
    ]);
  } catch (e) {
    await c.env.DB.prepare(`DELETE FROM creators WHERE id = ?1`).bind(id).run();
    return bad(c, 'One of those handles already belongs to another creator.', 409);
  }
  if (typeof c.req.query('suggestion') === 'string') {
    await c.env.DB.prepare(`UPDATE suggestions SET creator_id = ?1 WHERE id = ?2`).bind(id, Number(c.req.query('suggestion'))).run();
  }
  return c.json({ ok: true, id, slug: v.slug }, 201);
});

admin.put('/creators/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const before = await c.env.DB.prepare(`SELECT * FROM creators WHERE id = ?1`).bind(id).first<any>();
  if (!before) return bad(c, 'Not found', 404);
  const { error, value: v } = readCreatorBody(await c.req.json<any>().catch(() => ({})));
  if (error) return bad(c, error);
  const blocked = await publishCheck(c.env.DB, id, v.status);
  if (blocked) return bad(c, blocked);
  const clash = await c.env.DB.prepare(`SELECT 1 FROM creators WHERE slug = ?1 AND id != ?2`).bind(v.slug, id).first();
  if (clash) return bad(c, 'Another creator already uses that slug.', 409);
  const beforeHandles = (await c.env.DB.prepare(`SELECT platform, handle FROM creator_handles WHERE creator_id = ?1`).bind(id).all()).results;
  try {
    await c.env.DB.batch([
      c.env.DB.prepare(
        `UPDATE creators SET slug=?1, name=?2, name_hi=?3, followers=?4, sebi_reg_no=?5, is_sample=?6, status=?7, updated_at=datetime('now') WHERE id=?8`,
      ).bind(v.slug, v.name, v.name_hi, v.followers, v.sebi_reg_no, v.is_sample, v.status, id),
      c.env.DB.prepare(`DELETE FROM creator_handles WHERE creator_id = ?1`).bind(id),
      ...v.handles.map((h: any) => c.env.DB.prepare(`INSERT INTO creator_handles (creator_id, platform, handle) VALUES (?1, ?2, ?3)`).bind(id, h.platform, h.handle)),
      audit(c.env.DB, me(c).adminId, 'update', 'creator', id, { ...before, handles: beforeHandles }, v),
    ]);
  } catch {
    return bad(c, 'One of those handles already belongs to another creator.', 409);
  }
  await bumpCache(c.env.CACHE);
  return c.json({ ok: true, slug: v.slug });
});

admin.delete('/creators/:id', async (c) => {
  if (me(c).role !== 'admin') return bad(c, 'Only an admin can delete a creator. Moderators can hide one instead.', 403);
  const id = Number(c.req.param('id'));
  const before = await c.env.DB.prepare(`SELECT * FROM creators WHERE id = ?1`).bind(id).first();
  if (!before) return bad(c, 'Not found', 404);
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE suggestions SET creator_id = NULL WHERE creator_id = ?1`).bind(id),
    c.env.DB.prepare(`UPDATE corrections SET creator_id = NULL WHERE creator_id = ?1`).bind(id),
    c.env.DB.prepare(`DELETE FROM facts WHERE creator_id = ?1`).bind(id),
    c.env.DB.prepare(`DELETE FROM creator_handles WHERE creator_id = ?1`).bind(id),
    c.env.DB.prepare(`DELETE FROM creators WHERE id = ?1`).bind(id),
    audit(c.env.DB, me(c).adminId, 'delete', 'creator', id, before, null),
  ]);
  await bumpCache(c.env.CACHE);
  return c.json({ ok: true });
});

// A fact cannot be saved without a source and a checked date.
admin.put('/creators/:id/facts/:kind', async (c) => {
  const id = Number(c.req.param('id'));
  const kind = c.req.param('kind');
  if (!(FACT_KINDS as readonly string[]).includes(kind)) return bad(c, 'Unknown fact kind.');
  const creator = await c.env.DB.prepare(`SELECT id FROM creators WHERE id = ?1`).bind(id).first();
  if (!creator) return bad(c, 'Not found', 404);
  const b = await c.req.json<any>().catch(() => ({}));
  const headline_en = clampText(b.headline_en, 200);
  const detail_en = clampText(b.detail_en, 600);
  if (!headline_en || !detail_en) return bad(c, 'Write the fact and what it means in English.');
  if (!isIsoDate(b.checked_on)) return bad(c, 'Add the date you checked the source (YYYY-MM-DD).');
  if (Date.parse(b.checked_on) > Date.now() + 86400000) return bad(c, 'The checked date cannot be in the future.');
  const sourceId = Number(b.source_id);
  const source = sourceId ? await c.env.DB.prepare(`SELECT id FROM sources WHERE id = ?1`).bind(sourceId).first() : null;
  if (!source) return bad(c, 'Every fact needs a source. Pick one or add a new source first.');
  const status = b.status === 'hidden' ? 'hidden' : 'published';
  const before = await c.env.DB.prepare(`SELECT * FROM facts WHERE creator_id = ?1 AND kind = ?2`).bind(id, kind).first();
  const after = {
    headline_en, detail_en,
    short_en: clampText(b.short_en, 60) || null,
    headline_hi: clampText(b.headline_hi, 200) || null,
    detail_hi: clampText(b.detail_hi, 600) || null,
    source_id: sourceId, checked_on: b.checked_on, status,
  };
  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO facts (creator_id, kind, headline_en, detail_en, short_en, headline_hi, detail_hi, source_id, checked_on, status)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
       ON CONFLICT(creator_id, kind) DO UPDATE SET headline_en=excluded.headline_en, detail_en=excluded.detail_en,
         short_en=excluded.short_en, headline_hi=excluded.headline_hi, detail_hi=excluded.detail_hi,
         source_id=excluded.source_id, checked_on=excluded.checked_on, status=excluded.status, updated_at=datetime('now')`,
    ).bind(id, kind, after.headline_en, after.detail_en, after.short_en, after.headline_hi, after.detail_hi, after.source_id, after.checked_on, after.status),
    c.env.DB.prepare(`UPDATE creators SET updated_at = datetime('now') WHERE id = ?1`).bind(id),
    audit(c.env.DB, me(c).adminId, before ? 'update' : 'create', 'fact', `${id}:${kind}`, before, after),
  ]);
  await bumpCache(c.env.CACHE);
  return c.json({ ok: true });
});

admin.get('/preview/:slug', async (c) => {
  const sheet = await loadCreator(c.env.DB, c.req.param('slug'), true);
  return sheet ? c.json(sheet) : bad(c, 'Not found', 404);
});

// ---------- Sources ----------
admin.get('/sources', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT * FROM sources ORDER BY id DESC LIMIT 500`).all();
  return c.json({ items: rows.results });
});

admin.post('/sources', async (c) => {
  const b = await c.req.json<any>().catch(() => ({}));
  const title = clampText(b.title, 300);
  const url = clampText(b.url, 1000) || null;
  const kind = (SOURCE_KINDS as readonly string[]).includes(b.kind) ? b.kind : null;
  if (!title) return bad(c, 'Give the source a title.');
  if (!kind) return bad(c, 'Pick the kind of source.');
  if (url && !isHttpUrl(url)) return bad(c, 'The source link must start with https://');
  if (!isIsoDate(b.retrieved_on)) return bad(c, 'Add the date you looked at the source.');
  const row = await c.env.DB.prepare(
    `INSERT INTO sources (title, url, publisher, kind, retrieved_on, notes) VALUES (?1, ?2, ?3, ?4, ?5, ?6) RETURNING id`,
  ).bind(title, url, clampText(b.publisher, 200) || null, kind, b.retrieved_on, clampText(b.notes, 1000) || null).first<{ id: number }>();
  await audit(c.env.DB, me(c).adminId, 'create', 'source', row!.id, null, b).run();
  return c.json({ ok: true, id: row!.id }, 201);
});

// ---------- Glossary ----------
admin.get('/glossary', async (c) => c.json({ items: (await c.env.DB.prepare(`SELECT * FROM glossary ORDER BY sort, term`).all()).results }));

admin.put('/glossary/:id', async (c) => {
  const idParam = c.req.param('id');
  const b = await c.req.json<any>().catch(() => ({}));
  const v = {
    term: clampText(b.term, 80), term_hi: clampText(b.term_hi, 80) || null,
    meaning_en: clampText(b.meaning_en, 500), meaning_hi: clampText(b.meaning_hi, 500) || null,
    aliases: clampText(b.aliases, 300) || null, sort: Number.isFinite(Number(b.sort)) ? Number(b.sort) : 100,
  };
  if (!v.term || !v.meaning_en) return bad(c, 'A term and its English meaning are required.');
  try {
    if (idParam === 'new') {
      const r = await c.env.DB.prepare(`INSERT INTO glossary (term, term_hi, meaning_en, meaning_hi, aliases, sort) VALUES (?1,?2,?3,?4,?5,?6) RETURNING id`)
        .bind(v.term, v.term_hi, v.meaning_en, v.meaning_hi, v.aliases, v.sort).first<{ id: number }>();
      await audit(c.env.DB, me(c).adminId, 'create', 'glossary', r!.id, null, v).run();
    } else {
      const id = Number(idParam);
      const before = await c.env.DB.prepare(`SELECT * FROM glossary WHERE id = ?1`).bind(id).first();
      if (!before) return bad(c, 'Not found', 404);
      await c.env.DB.batch([
        c.env.DB.prepare(`UPDATE glossary SET term=?1, term_hi=?2, meaning_en=?3, meaning_hi=?4, aliases=?5, sort=?6 WHERE id=?7`)
          .bind(v.term, v.term_hi, v.meaning_en, v.meaning_hi, v.aliases, v.sort, id),
        audit(c.env.DB, me(c).adminId, 'update', 'glossary', id, before, v),
      ]);
    }
  } catch {
    return bad(c, 'That term already exists.', 409);
  }
  await bumpCache(c.env.CACHE);
  return c.json({ ok: true });
});

admin.delete('/glossary/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const before = await c.env.DB.prepare(`SELECT * FROM glossary WHERE id = ?1`).bind(id).first();
  if (!before) return bad(c, 'Not found', 404);
  await c.env.DB.batch([c.env.DB.prepare(`DELETE FROM glossary WHERE id = ?1`).bind(id), audit(c.env.DB, me(c).adminId, 'delete', 'glossary', id, before, null)]);
  await bumpCache(c.env.CACHE);
  return c.json({ ok: true });
});

// ---------- SEBI registry ----------
admin.get('/registry', async (c) => {
  const q = normalizeName(c.req.query('q') ?? '');
  const reg = (c.req.query('q') ?? '').trim().toUpperCase();
  if (q.length < 2) return c.json({ items: [] });
  const rows = await c.env.DB.prepare(
    `SELECT reg_no, type, name, email, contact_person, address, validity, active, last_seen FROM sebi_registry
     WHERE reg_no = ?1 OR name_norm LIKE ?2 OR lower(contact_person) LIKE ?2 ORDER BY active DESC, length(name) LIMIT 50`,
  ).bind(reg, `%${q.replace(/[%_]/g, '')}%`).all();
  return c.json({ items: rows.results });
});

admin.get('/imports', async (c) => {
  const runs = await c.env.DB.prepare(`SELECT * FROM import_runs ORDER BY id DESC LIMIT 30`).all();
  const state = await c.env.CACHE.get('sebi:import-state', 'json');
  return c.json({ runs: runs.results, inProgress: state });
});

admin.post('/imports/run', async (c) => {
  if (me(c).role !== 'admin') return bad(c, 'Only an admin can start an import.', 403);
  await c.env.CACHE.delete('sebi:last-cycle-done');
  try {
    const r = await runSebiImportSlice(c.env, Math.min(10, Number(c.env.SEBI_PAGES_PER_RUN) || 10));
    await audit(c.env.DB, me(c).adminId, 'run', 'sebi_import', null, null, r).run();
    return c.json({ ok: true, ...r, note: r.done ? 'Import finished.' : 'Started. The Cron job will continue it overnight, or press Run again.' });
  } catch (e) {
    return c.json({ error: `Import failed: ${String(e).slice(0, 300)}` }, 502);
  }
});

// ---------- Audit log and moderators ----------
admin.get('/audit', async (c) => {
  const rows = await c.env.DB.prepare(
    `SELECT l.id, l.action, l.entity, l.entity_id, l.before, l.after, l.at, a.name AS admin FROM audit_log l LEFT JOIN admins a ON a.id = l.admin_id ORDER BY l.id DESC LIMIT 200`,
  ).all();
  return c.json({ items: rows.results });
});

admin.get('/admins', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT id, email, name, role, active, last_login, created_at FROM admins ORDER BY id`).all();
  return c.json({ items: rows.results });
});

admin.post('/admins', async (c) => {
  if (me(c).role !== 'admin') return bad(c, 'Only an admin can add moderators.', 403);
  const b = await c.req.json<any>().catch(() => ({}));
  const email = clampText(b.email, 200).toLowerCase();
  const name = clampText(b.name, 100);
  const password = typeof b.password === 'string' ? b.password : '';
  const role = b.role === 'admin' ? 'admin' : 'moderator';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) return bad(c, 'Add a name and a valid email.');
  if (password.length < 12) return bad(c, 'Use a password of at least 12 characters.');
  try {
    const r = await c.env.DB.prepare(`INSERT INTO admins (email, name, password_hash, role) VALUES (?1, ?2, ?3, ?4) RETURNING id`)
      .bind(email, name, await hashPassword(password), role).first<{ id: number }>();
    await audit(c.env.DB, me(c).adminId, 'create', 'admin', r!.id, null, { email, name, role }).run();
  } catch {
    return bad(c, 'That email already has an account.', 409);
  }
  return c.json({ ok: true }, 201);
});

admin.post('/admins/:id/active', async (c) => {
  if (me(c).role !== 'admin') return bad(c, 'Only an admin can do this.', 403);
  const id = Number(c.req.param('id'));
  if (id === me(c).adminId) return bad(c, 'You cannot deactivate yourself.');
  const b = await c.req.json<any>().catch(() => ({}));
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE admins SET active = ?1 WHERE id = ?2`).bind(b.active ? 1 : 0, id),
    audit(c.env.DB, me(c).adminId, b.active ? 'activate' : 'deactivate', 'admin', id, null, null),
  ]);
  return c.json({ ok: true });
});

admin.post('/password', async (c) => {
  const b = await c.req.json<any>().catch(() => ({}));
  if (typeof b.newPassword !== 'string' || b.newPassword.length < 12) return bad(c, 'Use a password of at least 12 characters.');
  const row = await c.env.DB.prepare(`SELECT password_hash FROM admins WHERE id = ?1`).bind(me(c).adminId).first<any>();
  if (!row || !(await verifyPassword(String(b.currentPassword ?? ''), row.password_hash))) return bad(c, 'Your current password is wrong.');
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE admins SET password_hash = ?1 WHERE id = ?2`).bind(await hashPassword(b.newPassword), me(c).adminId),
    audit(c.env.DB, me(c).adminId, 'change_password', 'admin', me(c).adminId, null, null),
  ]);
  return c.json({ ok: true });
});

export default admin;
