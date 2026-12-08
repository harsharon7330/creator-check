import { findMentions, normalizeName, parseSocialLink, type ParsedLink } from './util';

export interface FactOut {
  kind: string;
  headline_en: string;
  detail_en: string;
  short_en: string | null;
  headline_hi: string | null;
  detail_hi: string | null;
  checked_on: string;
  source: { title: string; url: string | null; publisher: string | null; kind: string; retrieved_on: string };
}

export interface CreatorSheet {
  slug: string;
  name: string;
  name_hi: string | null;
  followers: string | null;
  is_sample: boolean;
  handles: { platform: string; handle: string }[];
  registry: { reg_no: string; type: string; name: string; validity: string | null; active: boolean; last_seen: string } | null;
  facts: FactOut[];
}

const FACT_ORDER = ['registration', 'paid_posts', 'earnings', 'past_calls'];

export async function loadCreator(db: D1Database, slug: string, includeUnpublished = false): Promise<CreatorSheet | null> {
  const c = await db
    .prepare(`SELECT * FROM creators WHERE slug = ?1 ${includeUnpublished ? '' : "AND status = 'published'"}`)
    .bind(slug)
    .first<Record<string, any>>();
  if (!c) return null;
  const [handles, facts, reg] = await db.batch([
    db.prepare(`SELECT platform, handle FROM creator_handles WHERE creator_id = ?1 ORDER BY id`).bind(c.id),
    db
      .prepare(
        `SELECT f.kind, f.headline_en, f.detail_en, f.short_en, f.headline_hi, f.detail_hi, f.checked_on,
                s.title AS s_title, s.url AS s_url, s.publisher AS s_publisher, s.kind AS s_kind, s.retrieved_on AS s_retrieved
         FROM facts f JOIN sources s ON s.id = f.source_id
         WHERE f.creator_id = ?1 AND f.status = 'published'`,
      )
      .bind(c.id),
    db.prepare(`SELECT reg_no, type, name, validity, active, last_seen FROM sebi_registry WHERE reg_no = ?1`).bind(c.sebi_reg_no ?? ''),
  ]);
  const r = (reg.results as any[])[0];
  return {
    slug: c.slug,
    name: c.name,
    name_hi: c.name_hi,
    followers: c.followers,
    is_sample: !!c.is_sample,
    handles: handles.results as any,
    registry: r ? { ...r, active: !!r.active } : null,
    facts: (facts.results as any[])
      .map((f) => ({
        kind: f.kind,
        headline_en: f.headline_en,
        detail_en: f.detail_en,
        short_en: f.short_en,
        headline_hi: f.headline_hi,
        detail_hi: f.detail_hi,
        checked_on: f.checked_on,
        source: { title: f.s_title, url: f.s_url, publisher: f.s_publisher, kind: f.s_kind, retrieved_on: f.s_retrieved },
      }))
      .sort((a, b) => FACT_ORDER.indexOf(a.kind) - FACT_ORDER.indexOf(b.kind)),
  };
}

export interface SearchResult {
  query: string;
  link: ParsedLink | null;
  creators: { slug: string; name: string; followers: string | null; is_sample: boolean; handles: string; registered: boolean }[];
  registry: { reg_no: string; type: string; name: string; validity: string | null }[];
  registryUpdated: string | null;
}

export async function searchCreators(db: D1Database, rawQuery: string): Promise<SearchResult> {
  const query = rawQuery.trim().slice(0, 200);
  const link = /^https?:\/\//i.test(query) ? parseSocialLink(query) : null;
  const handles = new Set<string>();
  if (link?.handle) handles.add(link.handle);
  if (!link) {
    const bare = query.replace(/^@/, '').toLowerCase();
    if (/^[a-z0-9._-]{2,60}$/.test(bare)) handles.add(bare);
    findMentions(query).forEach((h) => handles.add(h));
  }
  const norm = normalizeName(query.replace(/^@/, ''));
  const regNo = /^IN[AH]\d{9}$/i.test(query) ? query.toUpperCase() : null;

  const found = new Map<number, any>();
  if (handles.size) {
    const hs = [...handles];
    const rows = await db
      .prepare(
        `SELECT DISTINCT c.* FROM creators c JOIN creator_handles h ON h.creator_id = c.id
         WHERE c.status = 'published' AND h.handle IN (${hs.map((_, i) => `?${i + 1}`).join(',')})`,
      )
      .bind(...hs)
      .all<any>();
    rows.results.forEach((r) => found.set(r.id, r));
  }
  if (!link && norm.length >= 2) {
    const like = `%${norm.replace(/[%_]/g, '')}%`;
    const rows = await db
      .prepare(
        `SELECT DISTINCT c.* FROM creators c LEFT JOIN creator_handles h ON h.creator_id = c.id
         WHERE c.status = 'published' AND (lower(c.name) LIKE ?1 OR h.handle LIKE ?1 OR c.sebi_reg_no = ?2) LIMIT 10`,
      )
      .bind(like, regNo ?? '')
      .all<any>();
    rows.results.forEach((r) => found.set(r.id, r));
  }

  const ids = [...found.keys()];
  const handleRows = ids.length
    ? (
        await db
          .prepare(`SELECT creator_id, platform, handle FROM creator_handles WHERE creator_id IN (${ids.map((_, i) => `?${i + 1}`).join(',')})`)
          .bind(...ids)
          .all<any>()
      ).results
    : [];

  let registry: SearchResult['registry'] = [];
  if (regNo) {
    registry = (await db.prepare(`SELECT reg_no, type, name, validity FROM sebi_registry WHERE reg_no = ?1 AND active = 1`).bind(regNo).all<any>()).results;
  } else if (!link && norm.length >= 3) {
    registry = (
      await db
        .prepare(`SELECT reg_no, type, name, validity FROM sebi_registry WHERE active = 1 AND name_norm LIKE ?1 ORDER BY length(name) LIMIT 5`)
        .bind(`%${norm.replace(/[%_]/g, '')}%`)
        .all<any>()
    ).results;
  }
  const upd = await db.prepare(`SELECT max(finished_at) AS t FROM import_runs WHERE status = 'cycle_done'`).first<{ t: string | null }>();

  return {
    query,
    link,
    creators: [...found.values()].slice(0, 10).map((c) => ({
      slug: c.slug,
      name: c.name,
      followers: c.followers,
      is_sample: !!c.is_sample,
      registered: !!c.sebi_reg_no,
      handles: handleRows
        .filter((h) => h.creator_id === c.id)
        .map((h) => `@${h.handle} (${h.platform})`)
        .join(', '),
    })),
    registry,
    registryUpdated: upd?.t ?? null,
  };
}
