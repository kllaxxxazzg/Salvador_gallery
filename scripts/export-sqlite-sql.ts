import Database from "better-sqlite3";
import { writeFileSync } from "fs";
import { join } from "path";

const sqlitePath = join(process.cwd(), "dev.db");
const outPath = join(process.cwd(), "drizzle", "import-data.sql");

function esc(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  const s = String(value);
  if (s.includes("\n") || s.includes("'")) {
    let tag = "d";
    while (s.includes(`$${tag}$`)) tag += "_";
    return `$${tag}$${s}$${tag}$`;
  }
  return `'${s.replace(/'/g, "''")}'`;
}

function boolFromSqlite(v: unknown): boolean {
  return v === 1 || v === true;
}

const sqlite = new Database(sqlitePath, { readonly: true });
const lines: string[] = ["-- Import from dev.db", "BEGIN;"];

const users = sqlite
  .prepare("SELECT id, name, email, password, image, bio, role, created_at FROM users")
  .all() as Record<string, unknown>[];
for (const r of users) {
  lines.push(
    `INSERT INTO users (id, name, email, password, image, bio, role, created_at) VALUES (${esc(r.id)}, ${esc(r.name)}, ${esc(r.email)}, ${esc(r.password)}, ${esc(r.image)}, ${esc(r.bio)}, ${esc(r.role)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const authors = sqlite
  .prepare("SELECT id, name, image, bio, created_at FROM authors")
  .all() as Record<string, unknown>[];
for (const r of authors) {
  lines.push(
    `INSERT INTO authors (id, name, image, bio, created_at) VALUES (${esc(r.id)}, ${esc(r.name)}, ${esc(r.image)}, ${esc(r.bio)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const artworks = sqlite
  .prepare(
    "SELECT id, title, description, price, image, category, style, medium, size, year, available, views, artist_id, created_at FROM artworks"
  )
  .all() as Record<string, unknown>[];
for (const r of artworks) {
  lines.push(
    `INSERT INTO artworks (id, title, description, price, image, category, style, medium, size, year, available, views, artist_id, created_at) VALUES (${esc(r.id)}, ${esc(r.title)}, ${esc(r.description)}, ${esc(r.price)}, ${esc(r.image)}, ${esc(r.category)}, ${esc(r.style)}, ${esc(r.medium)}, ${esc(r.size)}, ${esc(r.year)}, ${boolFromSqlite(r.available)}, ${esc(r.views)}, ${esc(r.artist_id)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const likes = sqlite
  .prepare("SELECT id, user_id, artwork_id, created_at FROM likes")
  .all() as Record<string, unknown>[];
for (const r of likes) {
  lines.push(
    `INSERT INTO likes (id, user_id, artwork_id, created_at) VALUES (${esc(r.id)}, ${esc(r.user_id)}, ${esc(r.artwork_id)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const cartItems = sqlite
  .prepare("SELECT id, user_id, artwork_id, quantity, created_at FROM cart_items")
  .all() as Record<string, unknown>[];
for (const r of cartItems) {
  lines.push(
    `INSERT INTO cart_items (id, user_id, artwork_id, quantity, created_at) VALUES (${esc(r.id)}, ${esc(r.user_id)}, ${esc(r.artwork_id)}, ${esc(r.quantity)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const orders = sqlite
  .prepare(
    `SELECT id, user_id, total, subtotal, bulk_discount, promo_discount, promo_code,
            delivery_type, address_city, address_street, address_house, address_apartment,
            status, created_at FROM orders`
  )
  .all() as Record<string, unknown>[];
for (const r of orders) {
  lines.push(
    `INSERT INTO orders (id, user_id, total, subtotal, bulk_discount, promo_discount, promo_code, delivery_type, address_city, address_street, address_house, address_apartment, status, created_at) VALUES (${esc(r.id)}, ${esc(r.user_id)}, ${esc(r.total)}, ${esc(r.subtotal)}, ${esc(r.bulk_discount)}, ${esc(r.promo_discount)}, ${esc(r.promo_code)}, ${esc(r.delivery_type)}, ${esc(r.address_city)}, ${esc(r.address_street)}, ${esc(r.address_house)}, ${esc(r.address_apartment)}, ${esc(r.status)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const orderItems = sqlite
  .prepare("SELECT id, order_id, artwork_id, price FROM order_items")
  .all() as Record<string, unknown>[];
for (const r of orderItems) {
  lines.push(
    `INSERT INTO order_items (id, order_id, artwork_id, price) VALUES (${esc(r.id)}, ${esc(r.order_id)}, ${esc(r.artwork_id)}, ${esc(r.price)}) ON CONFLICT (id) DO NOTHING;`
  );
}

const blogPosts = sqlite
  .prepare(
    "SELECT id, title, excerpt, content, image, published, author_id, created_at FROM blog_posts"
  )
  .all() as Record<string, unknown>[];
for (const r of blogPosts) {
  lines.push(
    `INSERT INTO blog_posts (id, title, excerpt, content, image, published, author_id, created_at) VALUES (${esc(r.id)}, ${esc(r.title)}, ${esc(r.excerpt)}, ${esc(r.content)}, ${esc(r.image)}, ${boolFromSqlite(r.published)}, ${esc(r.author_id)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

lines.push("COMMIT;");
writeFileSync(outPath, lines.join("\n"), "utf8");
console.log("Wrote", outPath, `(${lines.length - 3} statements)`);
sqlite.close();
