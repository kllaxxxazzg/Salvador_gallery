CREATE TABLE IF NOT EXISTS "users" (
  "id" text PRIMARY KEY,
  "name" text,
  "email" text NOT NULL UNIQUE,
  "password" text,
  "image" text,
  "bio" text,
  "role" text NOT NULL DEFAULT 'user',
  "created_at" timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "authors" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "image" text,
  "bio" text,
  "created_at" timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "artworks" (
  "id" text PRIMARY KEY,
  "title" text NOT NULL,
  "description" text,
  "price" real NOT NULL,
  "image" text NOT NULL,
  "category" text NOT NULL,
  "style" text,
  "medium" text,
  "size" text,
  "year" integer,
  "available" boolean NOT NULL DEFAULT true,
  "views" integer NOT NULL DEFAULT 0,
  "artist_id" text NOT NULL REFERENCES "authors"("id"),
  "created_at" timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "likes" (
  "id" text PRIMARY KEY,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "artwork_id" text NOT NULL REFERENCES "artworks"("id") ON DELETE CASCADE,
  "created_at" timestamptz DEFAULT now(),
  UNIQUE("user_id", "artwork_id")
);

CREATE TABLE IF NOT EXISTS "cart_items" (
  "id" text PRIMARY KEY,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "artwork_id" text NOT NULL REFERENCES "artworks"("id") ON DELETE CASCADE,
  "quantity" integer NOT NULL DEFAULT 1,
  "created_at" timestamptz DEFAULT now(),
  UNIQUE("user_id", "artwork_id")
);

CREATE TABLE IF NOT EXISTS "orders" (
  "id" text PRIMARY KEY,
  "user_id" text NOT NULL REFERENCES "users"("id"),
  "total" real NOT NULL,
  "subtotal" real,
  "bulk_discount" real,
  "promo_discount" real,
  "promo_code" text,
  "delivery_type" text,
  "address_city" text,
  "address_street" text,
  "address_house" text,
  "address_apartment" text,
  "status" text NOT NULL DEFAULT 'pending',
  "created_at" timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "order_items" (
  "id" text PRIMARY KEY,
  "order_id" text NOT NULL REFERENCES "orders"("id"),
  "artwork_id" text NOT NULL REFERENCES "artworks"("id"),
  "price" real NOT NULL
);

CREATE TABLE IF NOT EXISTS "blog_posts" (
  "id" text PRIMARY KEY,
  "title" text NOT NULL,
  "excerpt" text NOT NULL,
  "content" text NOT NULL,
  "image" text,
  "published" boolean NOT NULL DEFAULT false,
  "author_id" text NOT NULL REFERENCES "users"("id"),
  "created_at" timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "idx_artworks_artist_id" ON "artworks" ("artist_id");
CREATE INDEX IF NOT EXISTS "idx_likes_user_id" ON "likes" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_orders_user_id" ON "orders" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_blog_posts_published" ON "blog_posts" ("published");
