import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { markTerms } from '../src/lib/glossary';
import { violatesPolicy } from '../src/lib/safety';
import { parseSebiPage } from '../src/lib/sebi';
import { findMentions, normalizeName, parseSocialLink, slugify } from '../src/lib/util';

describe('SEBI page parser', () => {
  const html = readFileSync(new URL('./fixtures/sebi-ia-page.html', import.meta.url), 'utf8');
  const { records, total } = parseSebiPage(html, 'IA');
  it('reads the total and every record', () => {
    expect(total).toBe(1109);
    expect(records).toHaveLength(2);
  });
  it('decodes entities and maps fields', () => {
    expect(records[0]).toMatchObject({
      reg_no: 'INA000017523',
      type: 'IA',
      name: '1 Finance Private Limited',
      email: 'compliance@1finance.co.in',
      contact_person: 'Mohan Kumar',
      validity: 'Dec 22, 2022 - Perpetual',
    });
    expect(records[1].validity).toBe('Oct 07, 2022 - Perpetual');
    expect(records[1].address).toBeNull();
  });
});

describe('AI output filter', () => {
  it.each([
    'You should buy this stock now.',
    'Consider holding it for the long term.',
    'The target is ₹480.',
    'This stock will rise next week.',
    'यह शेयर खरीदें',
    'Rohan is a scam.',
    'I would rate this creator 7/10.',
    'Book profits at the top.',
    'We recommend checking out this fund.',
  ])('blocks: %s', (s) => expect(violatesPolicy(s)).toBe(true));
  it.each([
    'A breakout is when a price moves above a level it struggled to cross before.',
    'A premium group is a paid group. The creator earns your fee whether or not the calls work.',
    "Before acting, check the creator's SEBI registration, paid posts, how they earn and past calls.",
  ])('allows: %s', (s) => expect(violatesPolicy(s)).toBe(false));
});

describe('social links', () => {
  it('reads handles from profile links', () => {
    expect(parseSocialLink('https://www.instagram.com/rohan.invests/')).toEqual({ platform: 'instagram', handle: 'rohan.invests', isPost: false });
    expect(parseSocialLink('https://youtube.com/@Meera.Research')).toMatchObject({ platform: 'youtube', handle: 'meera.research' });
    expect(parseSocialLink('https://x.com/chartguru.vikas/status/123')).toMatchObject({ platform: 'x', handle: 'chartguru.vikas', isPost: true });
    expect(parseSocialLink('https://t.me/rohan.invests')).toMatchObject({ platform: 'telegram', handle: 'rohan.invests' });
  });
  it('knows a reel link has no handle', () => {
    expect(parseSocialLink('https://instagram.com/reel/abc123')).toEqual({ platform: 'instagram', handle: null, isPost: true });
    expect(parseSocialLink('https://youtu.be/xyz')).toMatchObject({ platform: 'youtube', handle: null, isPost: true });
  });
  it('rejects garbage', () => expect(parseSocialLink('not a link')).toBeNull());
  it('finds mentions', () => expect(findMentions('Join @rohan.invests and @Meera_R. now')).toEqual(['rohan.invests', 'meera_r']));
});

describe('text helpers', () => {
  it('normalizes names', () => expect(normalizeName('  Meera Sharma, RA ')).toBe('meera sharma ra'));
  it('slugifies', () => expect(slugify('Chart Guru Vikas!')).toBe('chart-guru-vikas'));
});

describe('glossary marking', () => {
  const g = [
    { id: 1, term: 'Breakout', term_hi: null, meaning_en: 'x', meaning_hi: null, aliases: 'broke out' },
    { id: 2, term: 'Target price', term_hi: null, meaning_en: 'x', meaning_hi: null, aliases: 'target,tgt' },
    { id: 3, term: 'Premium group', term_hi: null, meaning_en: 'x', meaning_hi: null, aliases: 'premium' },
  ];
  it('marks terms and aliases, longest first', () => {
    const text = 'XYZ just gave a breakout! My target is 480. Join my premium group.';
    const { segments, termIds } = markTerms(text, g);
    expect(termIds.sort()).toEqual([1, 2, 3]);
    expect(segments.filter((s) => s.termId).map((s) => s.text)).toEqual(['breakout', 'target', 'premium group']);
    expect(segments.map((s) => s.text).join('')).toBe(text);
  });
  it('does not match inside words', () => expect(markTerms('targeted', g).termIds).toEqual([]));
});
