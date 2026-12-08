import { Hono, type Context } from 'hono';
import type { AppEnv } from '../env';
import { cached } from '../lib/cache';
import { loadCreator, searchCreators } from '../lib/creators';
import { markTerms, type GlossaryRow } from '../lib/glossary';
import { buildUserPrompt, SYSTEM_PROMPT, violatesPolicy } from '../lib/safety';
import { verifyTurnstile } from '../lib/turnstile';
import { clampText, clientKey, findMentions, isHttpUrl, parseSocialLink } from '../lib/util';

const pub = new Hono<AppEnv>();

const tooMany = (c: Context<AppEnv>) => c.json({ error: 'Too many requests. Please wait a minute and try again.' }, 429);

async function limited(c: Context<AppEnv>, rl: RateLimit, scope: string): Promise<boolean> {
  const key = await clientKey(c.req.raw, c.env.IP_HASH_SALT);
  const { success } = await rl.limit({ key: `${scope}:${key}` });
  return !success;
}

// Cloudflare's published always-pass test keys. Used only until real Turnstile keys are configured.
const TEST_SITE_KEY = '1x00000000000000000000AA';
const TEST_SECRET = '1x0000000000000000000000000000000AA';

async function human(c: Context<AppEnv>, token: unknown): Promise<boolean> {
  const secret = c.env.TURNSTILE_SECRET || (c.env.TURNSTILE_SITE_KEY === TEST_SITE_KEY ? TEST_SECRET : undefined);
  return verifyTurnstile(secret, token, c.req.header('CF-Connecting-IP') ?? null);
}

pub.get('/config', (c) =>
  c.json({
    turnstileSiteKey: c.env.TURNSTILE_SITE_KEY,
    aiEnabled: c.env.AI_ENABLED === 'true' && !!c.env.AI,
    uploadsEnabled: !!c.env.UPLOADS,
    contactEmail: c.env.CONTACT_EMAIL,
  }),
);

pub.get('/search', async (c) => {
  if (await limited(c, c.env.RL_READ, 'read')) return tooMany(c);
  const q = (c.req.query('q') ?? '').trim();
  if (q.length < 2) return c.json({ error: 'Type at least 2 characters.' }, 400);
  if (q.length > 200) return c.json({ error: 'That search is too long.' }, 400);
  const result = await cached(c.env.CACHE, `search:${q.toLowerCase()}`, 300, () => searchCreators(c.env.DB, q));
  return c.json(result);
});

pub.get('/creators', async (c) => {
  if (await limited(c, c.env.RL_READ, 'read')) return tooMany(c);
  const list = await cached(c.env.CACHE, 'creators:featured', 300, async () => {
    const rows = await c.env.DB.prepare(
      `SELECT slug, name, is_sample FROM creators WHERE status = 'published' ORDER BY is_sample DESC, updated_at DESC LIMIT 6`,
    ).all<any>();
    return rows.results.map((r) => ({ slug: r.slug, name: r.name, is_sample: !!r.is_sample }));
  });
  return c.json({ creators: list });
});

pub.get('/creators/:slug', async (c) => {
  if (await limited(c, c.env.RL_READ, 'read')) return tooMany(c);
  const slug = c.req.param('slug').toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return c.json({ error: 'Not found' }, 404);
  const sheet = await cached(c.env.CACHE, `creator:${slug}`, 300, () => loadCreator(c.env.DB, slug));
  if (!sheet) return c.json({ error: 'Not found' }, 404);
  return c.json(sheet);
});

const loadGlossary = (c: Context<AppEnv>) =>
  cached(c.env.CACHE, 'glossary', 3600, async () =>
    (await c.env.DB.prepare(`SELECT id, term, term_hi, meaning_en, meaning_hi, aliases FROM glossary ORDER BY sort, term`).all<GlossaryRow>()).results,
  );

pub.get('/glossary', async (c) => {
  if (await limited(c, c.env.RL_READ, 'read')) return tooMany(c);
  const rows = await loadGlossary(c);
  return c.json({ terms: rows.map(({ aliases, ...r }) => r) });
});

pub.post('/check-post', async (c) => {
  if (await limited(c, c.env.RL_READ, 'read')) return tooMany(c);
  const body = await c.req.json<any>().catch(() => ({}));
  const link = clampText(body.link, 500);
  const text = clampText(body.text, 2000);
  if (!link && !text) return c.json({ error: 'Paste a post link or the words from the post.' }, 400);
  if (link && !isHttpUrl(link)) return c.json({ error: 'That does not look like a link.' }, 400);

  // Find the creator from the link's @handle or @mentions in the text.
  const parsed = link ? parseSocialLink(link) : null;
  const handles = [parsed?.handle, ...findMentions(text)].filter(Boolean) as string[];
  let creator = null;
  if (handles.length) {
    const row = await c.env.DB.prepare(
      `SELECT c.slug FROM creators c JOIN creator_handles h ON h.creator_id = c.id
       WHERE c.status = 'published' AND h.handle IN (${handles.map((_, i) => `?${i + 1}`).join(',')}) LIMIT 1`,
    )
      .bind(...handles)
      .first<{ slug: string }>();
    if (row) creator = await cached(c.env.CACHE, `creator:${row.slug}`, 300, () => loadCreator(c.env.DB, row.slug));
  }

  const glossary = await loadGlossary(c);
  const { segments, termIds } = markTerms(text, glossary);
  const terms = glossary.filter((g) => termIds.includes(g.id)).map(({ aliases, ...g }) => g);

  // Optional AI explanation. Needs Turnstile, has its own rate limit and a hard output filter.
  let explanation: string | null = null;
  let aiNote: string | null = null;
  if (body.explain === true && text && c.env.AI_ENABLED === 'true' && c.env.AI) {
    if (!(await human(c, body.turnstileToken))) aiNote = 'verification_failed';
    else if (await limited(c, c.env.RL_AI, 'ai')) aiNote = 'rate_limited';
    else {
      try {
        const out: any = await c.env.AI.run(c.env.AI_MODEL as any, {
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: buildUserPrompt(text, terms.map((t) => t.term)) },
          ],
          max_tokens: 220,
          temperature: 0.2,
        } as any);
        const reply = String(out?.response ?? '').trim();
        if (reply && !violatesPolicy(reply)) explanation = reply;
        else aiNote = 'filtered';
      } catch (err) {
        console.error(JSON.stringify({ msg: 'ai_error', requestId: c.get('requestId'), err: String(err) }));
        aiNote = 'unavailable';
      }
    }
  }

  return c.json({
    link: parsed,
    creator,
    handlesTried: handles,
    segments,
    terms,
    explanation,
    aiNote,
  });
});

pub.post('/suggestions', async (c) => {
  if (await limited(c, c.env.RL_WRITE, 'write')) return tooMany(c);
  const body = await c.req.json<any>().catch(() => ({}));
  if (!(await human(c, body.turnstileToken))) return c.json({ error: 'Please complete the check and try again.' }, 400);
  const query = clampText(body.query, 200);
  const link = clampText(body.link, 500);
  const note = clampText(body.note, 1000);
  if (query.length < 2) return c.json({ error: 'Add the creator name or @handle.' }, 400);
  if (link && !isHttpUrl(link)) return c.json({ error: 'That link does not look right.' }, 400);
  await c.env.DB.prepare(`INSERT INTO suggestions (query, link, note) VALUES (?1, ?2, ?3)`).bind(query, link || null, note || null).run();
  return c.json({ ok: true }, 201);
});

const MAX_UPLOAD = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

pub.post('/corrections', async (c) => {
  if (await limited(c, c.env.RL_WRITE, 'write')) return tooMany(c);
  const len = Number(c.req.header('Content-Length') ?? 0);
  if (len > MAX_UPLOAD + 64 * 1024) return c.json({ error: 'The screenshot is too large. The limit is 5 MB.' }, 413);
  const form = await c.req.formData().catch(() => null);
  if (!form) return c.json({ error: 'Could not read the form.' }, 400);
  if (!(await human(c, form.get('turnstileToken')))) return c.json({ error: 'Please complete the check and try again.' }, 400);

  const kind = form.get('kind') === 'takedown' ? 'takedown' : 'error';
  const slug = clampText(form.get('creator'), 60).toLowerCase();
  const creatorName = clampText(form.get('creatorName'), 200);
  const factKindRaw = clampText(form.get('factKind'), 20);
  const factKind = ['registration', 'paid_posts', 'earnings', 'past_calls', 'other'].includes(factKindRaw) ? factKindRaw : 'other';
  const message = clampText(form.get('message'), 3000);
  const contact = clampText(form.get('contact'), 200);
  const isCreator = form.get('isCreator') === 'true' ? 1 : 0;
  if (message.length < 10) return c.json({ error: 'Tell us what is wrong in a sentence or two.' }, 400);

  let creatorId: number | null = null;
  if (slug) {
    const row = await c.env.DB.prepare(`SELECT id, name FROM creators WHERE slug = ?1`).bind(slug).first<{ id: number; name: string }>();
    if (row) creatorId = row.id;
  }

  let uploadKey: string | null = null;
  const file = form.get('screenshot');
  if (file && typeof file === 'object' && (file as File).size > 0 && c.env.UPLOADS) {
    const f = file as File;
    const ext = IMAGE_TYPES[f.type];
    if (!ext) return c.json({ error: 'Screenshots must be PNG, JPG or WebP.' }, 400);
    if (f.size > MAX_UPLOAD) return c.json({ error: 'The screenshot is too large. The limit is 5 MB.' }, 413);
    uploadKey = `corrections/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
    await c.env.UPLOADS.put(uploadKey, f.stream(), { httpMetadata: { contentType: f.type } });
  }

  await c.env.DB.prepare(
    `INSERT INTO corrections (kind, creator_id, creator_name, fact_kind, message, contact, is_creator, upload_key)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
  )
    .bind(kind, creatorId, creatorName || null, factKind, message, contact || null, isCreator, uploadKey)
    .run();
  return c.json({ ok: true }, 201);
});

export default pub;
