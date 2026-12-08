import "dotenv/config";
import pg from "pg";
import { createPostgresPool } from "./postgres.js";

pg.types.setTypeParser(20, value => Number(value));
pg.types.setTypeParser(1700, value => Number(value));
pg.types.setTypeParser(1114, value => value);
export const pool = createPostgresPool(process.env.SKILLSWAP_POSTGRES_URL, process.env.SKILLSWAP_POSTGRES_CA);

export async function rows(sql, params = [], db = pool) {
  let position = 0;
  const statement = sql.replace(/'(?:''|[^'])*'|\?/g, token =>
    token === "?" ? `$${++position}` : token);
  const result = await db.query(statement, params);
  if (result.command === "SELECT") return result.rows;
  return { affectedRows: result.rowCount, insertId: result.rows[0]?.id };
}
export class Problem extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
export function requireThat(condition, message, status = 400) {
  if (!condition) throw new Problem(message, status);
}
export async function transaction(fn) {
  const c = await pool.connect();
  try {
    
    await c.query("BEGIN");
    const result = await fn(c);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export async function lockUsers(c, ids) {
  for (const id of [...new Set(ids.map(Number))].sort((a, b) => a - b)) {
    const [u] = await rows(
      "SELECT id,active FROM users WHERE id=? FOR UPDATE",
      [id],
      c,
    );
    requireThat(u, "Account unavailable", 404);
  }
}
export const utc = (value) =>
  new Date(value).toISOString().slice(0, 19).replace("T", " ");
export const fromDb = (value) =>
  new Date(String(value).replace(" ", "T") + "Z");
export async function audit(c, actor, action, id, details = {}) {
  await rows(
    "INSERT INTO audit_events(actor_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?)",
    [actor, action, "session", id, JSON.stringify(details)],
    c,
  );
}
