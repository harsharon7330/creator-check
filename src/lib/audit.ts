export function audit(db: D1Database, adminId: number | null, action: string, entity: string, entityId: string | number | null, before: unknown, after: unknown) {
  return db
    .prepare(`INSERT INTO audit_log (admin_id, action, entity, entity_id, before, after) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
    .bind(adminId, action, entity, entityId == null ? null : String(entityId), before == null ? null : JSON.stringify(before), after == null ? null : JSON.stringify(after));
}
