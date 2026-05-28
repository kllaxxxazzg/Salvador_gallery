import pg from "pg";
import { readFileSync } from "fs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL missing");
  process.exit(1);
}

async function main() {
  const sql = readFileSync("drizzle/import-data.sql", "utf8");
  const client = new pg.Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15_000,
    query_timeout: 60_000,
  });
  await client.connect();
  await client.query(sql);
  console.log("Import OK");
  await client.end();
}

main().catch((err) => {
  console.error(err);
  console.error(
    "\nIf connection fails from this PC, run drizzle/import-data.sql in Supabase SQL Editor instead."
  );
  process.exit(1);
});
