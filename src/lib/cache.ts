/**
 * KV cache with a global version number. Any admin write bumps the version,
 * which retires every cached public response at once.
 */
const VER_KEY = 'cache:ver';

export async function cacheVersion(kv: KVNamespace): Promise<string> {
  return (await kv.get(VER_KEY, { cacheTtl: 60 })) ?? '1';
}

export async function bumpCache(kv: KVNamespace): Promise<void> {
  await kv.put(VER_KEY, String(Date.now()));
}

export async function cached<T>(kv: KVNamespace, key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const ver = await cacheVersion(kv);
  const full = `c:${ver}:${key}`;
  const hit = await kv.get<T>(full, 'json');
  if (hit !== null) return hit;
  const value = await load();
  await kv.put(full, JSON.stringify(value), { expirationTtl: Math.max(60, ttl) });
  return value;
}
