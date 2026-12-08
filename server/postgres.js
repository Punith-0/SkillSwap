import pg from "pg";

export function createPostgresPool(connectionString, ca) {
  if (!connectionString) throw new Error("Set SKILLSWAP_POSTGRES_URL");
  const url = new URL(connectionString);
  for (const key of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert']) url.searchParams.delete(key);
  return new pg.Pool({
    connectionString: url.toString(),
    max: 8,
    options: "-c timezone=UTC -c search_path=skillswap_candidate,public",
    ssl: ca ? { ca: ca.replace(/\\n/g, "\n"), rejectUnauthorized: true } : undefined,
  });
}
