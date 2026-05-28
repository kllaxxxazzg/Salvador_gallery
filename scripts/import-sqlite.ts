import Database from "better-sqlite3";
import { existsSync } from "fs";
import { join } from "path";
import postgres from "postgres";

const sqlitePath =
  process.env.SQLITE_PATH ?? join(process.cwd(), "dev.db");
const url = process.env.DATABASE_URL;

if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

if (!existsSync(sqlitePath)) {
  console.error("SQLite file not found:", sqlitePath);
  process.exit(1);
}

const sqlite = new Database(sqlitePath, { readonly: true });
const pg = postgres(url, { max: 1, ssl: "require" });

function boolFromSqlite(v: unknown): boolean {
  return v === 1 || v === true;
}

async function importTable(
  table: string,
  columns: string[],
  rows: Record<string, unknown>[]
) {
  if (!rows.length) {
    console.log(`  ${table}: 0 rows (skip)`);
    return;
  }

  const cols = columns.map((c) => `"${c}"`).join(", ");
  for (const row of rows) {
    const values = columns.map((c) => row[c]);
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
    await pg.unsafe(
      `INSERT INTO "${table}" (${cols}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
      values as (string | number | boolean | null)[]
    );
  }
  console.log(`  ${table}: ${rows.length} rows`);
}

async function main() {
  const users = sqlite
    .prepare(
      "SELECT id, name, email, password, image, bio, role, created_at FROM users"
    )
    .all() as Record<string, unknown>[];

  await importTable("users", [
    "id",
    "name",
    "email",
    "password",
    "image",
    "bio",
    "role",
    "created_at",
  ], users);

  const authors = sqlite
    .prepare("SELECT id, name, image, bio, created_at FROM authors")
    .all() as Record<string, unknown>[];
  await importTable("authors", ["id", "name", "image", "bio", "created_at"], authors);

  const artworks = sqlite
    .prepare(
      `SELECT id, title, description, price, image, category, style, medium, size, year,
              available, views, artist_id, created_at FROM artworks`
    )
    .all()
    .map((r) => ({
      ...(r as Record<string, unknown>),
      available: boolFromSqlite((r as Record<string, unknown>).available),
    }));
  await importTable(
    "artworks",
    [
      "id",
      "title",
      "description",
      "price",
      "image",
      "category",
      "style",
      "medium",
      "size",
      "year",
      "available",
      "views",
      "artist_id",
      "created_at",
    ],
    artworks
  );

  const likes = sqlite
    .prepare("SELECT id, user_id, artwork_id, created_at FROM likes")
    .all() as Record<string, unknown>[];
  await importTable("likes", ["id", "user_id", "artwork_id", "created_at"], likes);

  const cartItems = sqlite
    .prepare(
      "SELECT id, user_id, artwork_id, quantity, created_at FROM cart_items"
    )
    .all() as Record<string, unknown>[];
  await importTable(
    "cart_items",
    ["id", "user_id", "artwork_id", "quantity", "created_at"],
    cartItems
  );

  const orders = sqlite
    .prepare(
      `SELECT id, user_id, total, subtotal, bulk_discount, promo_discount, promo_code,
              delivery_type, address_city, address_street, address_house, address_apartment,
              status, created_at FROM orders`
    )
    .all() as Record<string, unknown>[];
  await importTable(
    "orders",
    [
      "id",
      "user_id",
      "total",
      "subtotal",
      "bulk_discount",
      "promo_discount",
      "promo_code",
      "delivery_type",
      "address_city",
      "address_street",
      "address_house",
      "address_apartment",
      "status",
      "created_at",
    ],
    orders
  );

  const orderItems = sqlite
    .prepare("SELECT id, order_id, artwork_id, price FROM order_items")
    .all() as Record<string, unknown>[];
  await importTable("order_items", ["id", "order_id", "artwork_id", "price"], orderItems);

  const blogPosts = sqlite
    .prepare(
      `SELECT id, title, excerpt, content, image, published, author_id, created_at
       FROM blog_posts`
    )
    .all()
    .map((r) => ({
      ...(r as Record<string, unknown>),
      published: boolFromSqlite((r as Record<string, unknown>).published),
    }));
  await importTable(
    "blog_posts",
    [
      "id",
      "title",
      "excerpt",
      "content",
      "image",
      "published",
      "author_id",
      "created_at",
    ],
    blogPosts
  );

  console.log("Import complete.");
  sqlite.close();
  await pg.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
