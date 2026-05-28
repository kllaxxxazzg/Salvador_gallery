import {
  boolean,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  password: text("password"),
  image: text("image"),
  bio: text("bio"),
  role: text("role").notNull().default("user"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const authors = pgTable("authors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  image: text("image"),
  bio: text("bio"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const artworks = pgTable("artworks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  image: text("image").notNull(),
  category: text("category").notNull(),
  style: text("style"),
  medium: text("medium"),
  size: text("size"),
  year: integer("year"),
  available: boolean("available").notNull().default(true),
  views: integer("views").notNull().default(0),
  artistId: text("artist_id")
    .notNull()
    .references(() => authors.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const likes = pgTable(
  "likes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    artworkId: text("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [uniqueIndex("likes_user_artwork_idx").on(t.userId, t.artworkId)]
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    artworkId: text("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [uniqueIndex("cart_items_user_artwork_idx").on(t.userId, t.artworkId)]
);

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  total: real("total").notNull(),
  subtotal: real("subtotal"),
  bulkDiscount: real("bulk_discount"),
  promoDiscount: real("promo_discount"),
  promoCode: text("promo_code"),
  deliveryType: text("delivery_type"),
  addressCity: text("address_city"),
  addressStreet: text("address_street"),
  addressHouse: text("address_house"),
  addressApartment: text("address_apartment"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id),
  artworkId: text("artwork_id")
    .notNull()
    .references(() => artworks.id),
  price: real("price").notNull(),
});

export const blogPosts = pgTable("blog_posts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  image: text("image"),
  published: boolean("published").notNull().default(false),
  authorId: text("author_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Author = typeof authors.$inferSelect;
export type Artwork = typeof artworks.$inferSelect;
export type Like = typeof likes.$inferSelect;
export type CartItem = typeof cartItems.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
