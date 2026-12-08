/** Lower-case, strip accents/punctuation, collapse spaces. Used for name search. */
export function normalizeName(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ऀ-ॿ]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function slugify(s: string): string {
  return normalizeName(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'creator';
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isIsoDate(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

export function clampText(s: unknown, max: number): string {
  return typeof s === 'string' ? s.trim().slice(0, max) : '';
}

export function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Hash the client IP so raw IPs are never used as storage keys. */
export async function clientKey(req: Request, salt = ''): Promise<string> {
  const ip = req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || 'local';
  return (await sha256Hex(salt + ip)).slice(0, 32);
}

export interface ParsedLink {
  platform: string;
  handle: string | null;
  isPost: boolean;
}

const HOSTS: Record<string, string> = {
  'instagram.com': 'instagram',
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'x.com': 'x',
  'twitter.com': 'x',
  't.me': 'telegram',
  'telegram.me': 'telegram',
  'facebook.com': 'facebook',
  'fb.com': 'facebook',
  'linkedin.com': 'linkedin',
};

const RESERVED = new Set(['reel', 'reels', 'p', 'tv', 'stories', 'watch', 'shorts', 'channel', 'c', 'user', 'status', 'share', 'in', 'posts', 'video', 'videos', 'live', 'embed', 'explore', 's']);

/** Pull a platform and @handle out of a social media link, when the link contains one. */
export function parseSocialLink(raw: string): ParsedLink | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www\.|m\.|mobile\.)/, '').toLowerCase();
  const platform = HOSTS[host];
  if (!platform) return { platform: 'website', handle: null, isPost: false };
  const parts = u.pathname.split('/').filter(Boolean);
  let handle: string | null = null;
  let isPost = false;
  if (platform === 'youtube') {
    const at = parts.find((p) => p.startsWith('@'));
    if (at) handle = at.slice(1);
    else if ((parts[0] === 'c' || parts[0] === 'user') && parts[1]) handle = parts[1];
    isPost = host === 'youtu.be' || parts[0] === 'watch' || parts[0] === 'shorts' || parts[0] === 'live';
  } else if (platform === 'linkedin') {
    if (parts[0] === 'in' && parts[1]) handle = parts[1];
    isPost = parts[0] === 'posts' || parts[0] === 'feed';
  } else {
    if (parts[0] && !RESERVED.has(parts[0].toLowerCase())) handle = parts[0];
    isPost = parts.length > 1 || (parts[0] !== undefined && RESERVED.has(parts[0].toLowerCase()));
  }
  if (handle) handle = decodeURIComponent(handle).replace(/^@/, '').toLowerCase();
  if (handle && !/^[a-z0-9._-]{1,60}$/.test(handle)) handle = null;
  return { platform, handle, isPost };
}

/** Find @handles mentioned in free text. */
export function findMentions(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/(?:^|[^a-z0-9_])@([a-z0-9._]{2,30})/gi)) out.add(m[1].toLowerCase().replace(/\.$/, ''));
  return [...out].slice(0, 10);
}
