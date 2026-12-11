import { normalizeName } from './util';

export interface SebiRecord {
  reg_no: string;
  type: 'IA' | 'RA';
  name: string;
  email: string | null;
  contact_person: string | null;
  address: string | null;
  validity: string | null;
}

export const SEBI_TYPES = { IA: 13, RA: 14 } as const;
export const SEBI_AJAX_URL = 'https://www.sebi.gov.in/sebiweb/ajax/other/getintmfpiinfo.jsp';
const SEBI_URLS = [SEBI_AJAX_URL, 'https://sebi.gov.in/sebiweb/ajax/other/getintmfpiinfo.jsp'];
export const PAGE_SIZE = 25;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse one page of SEBI's intermediary list. Each record is a block of
 * <div class='card-view'><div class='title'><span>Label</span></div><div class='value'><span>Value</span></div></div>
 * rows that starts with a "Name" row.
 */
export function parseSebiPage(html: string, type: 'IA' | 'RA'): { records: SebiRecord[]; total: number | null } {
  const totalMatch = html.match(/of\s+(\d+)\s+records/i);
  const total = totalMatch ? Number(totalMatch[1]) : null;
  const rowRe = /class=['"]card-view['"][^>]*>\s*<div class=['"]title['"]>\s*<span>([^<]*)<\/span>\s*<\/div>\s*<div class=['"]value[^'"]*['"]>\s*<span>([^<]*)<\/span>/gi;
  const records: SebiRecord[] = [];
  let cur: Record<string, string> | null = null;
  const flush = () => {
    if (cur && cur['name'] && cur['registration no.']) {
      records.push({
        reg_no: cur['registration no.'].toUpperCase(),
        type,
        name: cur['name'],
        email: cur['e-mail'] || null,
        contact_person: cur['contact person'] || null,
        address: cur['address'] || null,
        validity: cur['validity'] || null,
      });
    }
  };
  for (const m of html.matchAll(rowRe)) {
    const label = decodeEntities(m[1]).toLowerCase();
    const value = decodeEntities(m[2]);
    if (label === 'name') {
      flush();
      cur = {};
    }
    if (cur && !(label in cur)) cur[label] = value;
  }
  flush();
  return { records, total };
}

export async function fetchSebiPage(type: 'IA' | 'RA', page: number, fetcher: typeof fetch = fetch): Promise<string> {
  const body = new URLSearchParams({
    nextValue: '1', next: 'n', intmId: String(SEBI_TYPES[type]), contPer: '', name: '', regNo: '', email: '',
    location: '', exchange: '', affiliate: '', alp: '', language: '2', model: '', esgCategory: '',
    doDirect: String(page), intmIds: '',
  });
  const errors: string[] = [];
  for (const url of SEBI_URLS) {
    const res = await fetcher(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (compatible; CreatorCheckBot/1.0; public register sync)',
        Accept: 'text/html,*/*',
        Referer: `https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=${SEBI_TYPES[type]}`,
      },
      body,
    });
    if (res.ok) return res.text();
    const snippet = (await res.text().catch(() => '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
    errors.push(`${new URL(url).host} HTTP ${res.status}${res.headers.get('cf-ray') ? ' (cf)' : ''} ${snippet}`);
  }
  throw new Error(`SEBI ${type} page ${page}: ${errors.join(' | ')}`);
}

export function upsertStatements(db: D1Database, records: SebiRecord[]): D1PreparedStatement[] {
  const stmt = db.prepare(
    `INSERT INTO sebi_registry (reg_no, type, name, name_norm, email, contact_person, address, validity, last_seen, active)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, datetime('now'), 1)
     ON CONFLICT(reg_no) DO UPDATE SET type=excluded.type, name=excluded.name, name_norm=excluded.name_norm,
       email=excluded.email, contact_person=excluded.contact_person, address=excluded.address,
       validity=excluded.validity, last_seen=datetime('now'), active=1`,
  );
  return records.map((r) =>
    stmt.bind(r.reg_no, r.type, r.name, normalizeName(r.name), r.email, r.contact_person, r.address, r.validity),
  );
}

interface ImportState {
  cycleId: string;
  startedAt: string;
  type: 'IA' | 'RA';
  page: number;
  totals: { IA?: number; RA?: number };
}

const STATE_KEY = 'sebi:import-state';

/**
 * Runs a slice of the SEBI import. Each Cron run fetches up to `pagesPerRun` pages and remembers where it
 * stopped, so a full refresh (about 145 pages) finishes over a few runs without hitting subrequest limits.
 * When both lists are done, records not seen in this cycle are marked inactive.
 */
export async function runSebiImportSlice(
  env: { DB: D1Database; CACHE: KVNamespace },
  pagesPerRun: number,
  fetcher: typeof fetch = fetch,
): Promise<{ done: boolean; pages: number; records: number }> {
  const now = new Date().toISOString();
  let state = (await env.CACHE.get<ImportState>(STATE_KEY, 'json')) ?? null;
  if (!state) {
    // Start a new cycle at most once a day.
    const lastDone = await env.CACHE.get('sebi:last-cycle-done');
    if (lastDone && Date.now() - Date.parse(lastDone) < 20 * 3600 * 1000) return { done: true, pages: 0, records: 0 };
    state = { cycleId: now, startedAt: now.replace('T', ' ').slice(0, 19), type: 'IA', page: 0, totals: {} };
  }
  let pages = 0;
  let records = 0;
  let firstPage = state.page;
  try {
    while (pages < pagesPerRun) {
      const html = await fetchSebiPage(state.type, state.page, fetcher);
      const parsed = parseSebiPage(html, state.type);
      if (parsed.total != null) state.totals[state.type] = parsed.total;
      if (parsed.records.length) await env.DB.batch(upsertStatements(env.DB, parsed.records));
      records += parsed.records.length;
      pages++;
      state.page++;
      const total = state.totals[state.type] ?? 0;
      const finishedType = parsed.records.length === 0 || state.page * PAGE_SIZE >= total;
      if (finishedType) {
        await logRun(env.DB, state, firstPage, records, 'ok');
        records = 0;
        if (state.type === 'IA') {
          state = { ...state, type: 'RA', page: 0 };
          firstPage = 0;
        } else {
          await env.DB.prepare(`UPDATE sebi_registry SET active = 0 WHERE last_seen < ?1`).bind(state.startedAt).run();
          await env.DB.prepare(
            `INSERT INTO import_runs (cycle_id, type, records, status, finished_at) VALUES (?1, 'ALL', (SELECT COUNT(*) FROM sebi_registry WHERE active = 1), 'cycle_done', datetime('now'))`,
          ).bind(state.cycleId).run();
          await env.CACHE.delete(STATE_KEY);
          await env.CACHE.put('sebi:last-cycle-done', new Date().toISOString());
          return { done: true, pages, records };
        }
      }
    }
    await logRun(env.DB, state, firstPage, records, 'ok');
    await env.CACHE.put(STATE_KEY, JSON.stringify(state));
    return { done: false, pages, records };
  } catch (err) {
    await logRun(env.DB, state, firstPage, records, 'error', String(err).slice(0, 500));
    await env.CACHE.put(STATE_KEY, JSON.stringify(state));
    throw err;
  }
}

async function logRun(db: D1Database, s: ImportState, firstPage: number, records: number, status: string, error?: string) {
  await db
    .prepare(
      `INSERT INTO import_runs (cycle_id, type, pages, records, total, status, error, finished_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, datetime('now'))`,
    )
    .bind(s.cycleId, s.type, `${firstPage}-${Math.max(firstPage, s.page - 1)}`, records, s.totals[s.type] ?? null, status, error ?? null)
    .run();
}
