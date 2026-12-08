export interface GlossaryRow {
  id: number;
  term: string;
  term_hi: string | null;
  meaning_en: string;
  meaning_hi: string | null;
  aliases: string | null;
}

export interface Segment {
  text: string;
  termId?: number;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Split text into plain segments and segments that match a glossary term or alias. */
export function markTerms(text: string, glossary: GlossaryRow[]): { segments: Segment[]; termIds: number[] } {
  const patterns: { re: string; id: number }[] = [];
  for (const g of glossary) {
    const words = [g.term.replace(/\s*\(.*\)$/, ''), ...(g.aliases ?? '').split(',')].map((w) => w.trim()).filter((w) => w.length >= 2);
    for (const w of words) patterns.push({ re: escapeRe(w), id: g.id });
  }
  if (!patterns.length || !text) return { segments: [{ text }], termIds: [] };
  patterns.sort((a, b) => b.re.length - a.re.length); // longest first
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${patterns.map((p) => p.re).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const lookup = new Map(patterns.map((p) => [p.re.toLowerCase().replace(/\\/g, ''), p.id]));
  const segments: Segment[] = [];
  const ids = new Set<number>();
  let last = 0;
  for (const m of text.matchAll(re)) {
    const id = lookup.get(m[0].toLowerCase());
    if (id == null) continue;
    if (m.index! > last) segments.push({ text: text.slice(last, m.index) });
    segments.push({ text: m[0], termId: id });
    ids.add(id);
    last = m.index! + m[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return { segments, termIds: [...ids] };
}
