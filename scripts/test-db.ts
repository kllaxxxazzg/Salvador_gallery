import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL missing");
  process.exit(1);
}

const sql = postgres(url, { max: 1, ssl: "require" });

async function main() {
  const rows = await sql`select 1 as ok`;
  console.log("connected", rows);
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
