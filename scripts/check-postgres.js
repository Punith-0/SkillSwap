import "dotenv/config";
import { createPostgresPool } from "../server/postgres.js";

const { SKILLSWAP_POSTGRES_URL, SKILLSWAP_POSTGRES_CA } = process.env;
if (!SKILLSWAP_POSTGRES_URL) throw new Error("Configure SKILLSWAP_POSTGRES_URL.");
const pool = createPostgresPool(SKILLSWAP_POSTGRES_URL, SKILLSWAP_POSTGRES_CA);
try {
  const { rows: [summary] } = await pool.query(`
    SELECT COUNT(*)::integer AS table_count
    FROM information_schema.tables
    WHERE table_schema = 'skillswap_candidate' AND table_type = 'BASE TABLE'
  `);
  if (summary.table_count === 0) throw new Error("SkillSwap PostgreSQL schema is empty.");
  const { rows: [accounts] } = await pool.query("SELECT COUNT(*)::integer AS user_count FROM users");
  console.log(`PostgreSQL connection verified. ${summary.table_count} tables, ${accounts.user_count} users.`);
} finally {
  await pool.end();
}
