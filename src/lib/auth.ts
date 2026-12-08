import type { AdminSession } from '../env';
import { sha256Hex } from './util';

// Workers' WebCrypto caps PBKDF2 at 100,000 iterations.
const ITERATIONS = 100_000;
const SESSION_TTL = 12 * 3600;
export const SESSION_COOKIE = '__Host-cc_admin';
export const SESSION_COOKIE_DEV = 'cc_admin';

const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

/** Format: pbkdf2$<iterations>$<salt b64>$<hash b64> (same as scripts/create-admin.mjs). */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, iter, salt, hash] = stored.split('$');
  if (alg !== 'pbkdf2' || !iter || !salt || !hash) return false;
  const got = new Uint8Array(await derive(password, unb64(salt), Number(iter)));
  const want = unb64(hash);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i];
  return diff === 0;
}

export async function createSession(kv: KVNamespace, s: AdminSession): Promise<string> {
  const token = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' })[c]!);
  await kv.put(`sess:${await sha256Hex(token)}`, JSON.stringify(s), { expirationTtl: SESSION_TTL });
  return token;
}

export async function readSession(kv: KVNamespace, token: string | undefined): Promise<AdminSession | null> {
  if (!token || token.length > 100) return null;
  return kv.get<AdminSession>(`sess:${await sha256Hex(token)}`, 'json');
}

export async function destroySession(kv: KVNamespace, token: string | undefined) {
  if (token) await kv.delete(`sess:${await sha256Hex(token)}`);
}

export { SESSION_TTL };
