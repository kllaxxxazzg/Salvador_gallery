import { readFileSync } from "fs";
import { join } from "path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const sql = postgres(url, { max: 1, ssl: "require" });
const migrationPath = join(process.cwd(), "drizzle", "0000_init.sql");
const migration = readFileSync(migrationPath, "utf8");

async function main() {
  await sql.unsafe(migration);
  console.log("Migration applied:", migrationPath);
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
