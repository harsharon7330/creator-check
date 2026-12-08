const TABLES = ['creators', 'creator_handles', 'sources', 'facts', 'glossary', 'suggestions', 'corrections', 'admins', 'audit_log'];

/** Weekly JSON export of the core tables into R2 (D1 Time Travel covers point-in-time restores). */
export async function weeklyBackup(env: { DB: D1Database; UPLOADS?: R2Bucket }): Promise<string> {
  if (!env.UPLOADS) return 'skipped: R2 not configured';
  const out: Record<string, unknown[]> = {};
  for (const t of TABLES) {
    const rows = (await env.DB.prepare(`SELECT * FROM ${t}`).all()).results;
    // Never put password hashes in a backup file.
    out[t] = t === 'admins' ? rows.map(({ password_hash, ...r }: any) => r) : rows;
  }
  const key = `backups/${new Date().toISOString().slice(0, 10)}.json`;
  await env.UPLOADS.put(key, JSON.stringify({ createdAt: new Date().toISOString(), tables: out }), {
    httpMetadata: { contentType: 'application/json' },
  });
  // Keep the last 12 weekly backups.
  const list = await env.UPLOADS.list({ prefix: 'backups/' });
  const keys = list.objects.map((o) => o.key).sort();
  if (keys.length > 12) await env.UPLOADS.delete(keys.slice(0, keys.length - 12));
  return key;
}

/** Delete correction screenshots 90 days after the report was closed (as promised in the privacy notice). */
export async function purgeOldUploads(env: { DB: D1Database; UPLOADS?: R2Bucket }): Promise<number> {
  if (!env.UPLOADS) return 0;
  const rows = (
    await env.DB.prepare(
      `SELECT id, upload_key FROM corrections WHERE upload_key IS NOT NULL AND status IN ('resolved','rejected') AND reviewed_at < datetime('now', '-90 days')`,
    ).all<{ id: number; upload_key: string }>()
  ).results;
  if (!rows.length) return 0;
  await env.UPLOADS.delete(rows.map((r) => r.upload_key));
  await env.DB.batch(rows.map((r) => env.DB.prepare(`UPDATE corrections SET upload_key = NULL WHERE id = ?1`).bind(r.id)));
  return rows.length;
}
