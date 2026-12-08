import { readFile, readdir } from 'node:fs/promises';
import { pool } from '../server/db.js';
const c=await pool.connect();
try {
 await c.query('BEGIN');
 await c.query('SELECT pg_advisory_xact_lock(718401)');
 const existing=await c.query("SELECT to_regclass('skillswap_candidate.users') AS users");
 if(!existing.rows[0].users) {
   await c.query(await readFile(new URL('../sql/postgres/001-baseline.sql',import.meta.url),'utf8'));
 }
 await c.query('CREATE TABLE IF NOT EXISTS schema_migrations(version varchar(100) PRIMARY KEY,applied_at timestamp DEFAULT CURRENT_TIMESTAMP)');
 await c.query("INSERT INTO schema_migrations(version) VALUES('postgres-001-baseline') ON CONFLICT DO NOTHING");
 await c.query('COMMIT');
 console.log('PostgreSQL schema ready');
} catch(e) {await c.query('ROLLBACK');throw e;} finally {c.release();await pool.end();}
