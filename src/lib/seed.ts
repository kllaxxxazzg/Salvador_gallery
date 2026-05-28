import { count, eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";
import {
  users,
  authors,
  artworks,
  blogPosts,
} from "./schema";
import { mockArtworks } from "./mockArtworks";
import { DEFAULT_AUTHOR_BIO } from "./authors";

const mockPosts = [
  {
    title: "Как выбрать картину, скульптуру или вазу? Гид по видам искусства для вашего дома",
    excerpt:
      "Выбор произведения искусства для дома — это не просто покупка декора. Это создание особой атмосферы, которая будет вдохновлять вас каждый день.",
    content: `<p>Выбор произведения искусства для дома — это не просто покупка декора. Это создание особой атмосферы, которая будет вдохновлять вас каждый день. Но с таким разнообразием работ, как не потеряться и найти именно своё?</p>
<h2>Живопись</h2>
<p>Картины маслом, акварелью или акрилом — классический выбор для интерьера. Они создают тепло и атмосферу. При выборе обращайте внимание на цветовую гамму: она должна перекликаться с основными тонами вашего помещения.</p>
<h2>Графика и принты</h2>
<p>Отличный вариант, если вы хотите добавить выразительности без больших вложений. Современные художники создают лимитированные серии, которые со временем становятся коллекционными ценностями.</p>
<h2>Скульптура</h2>
<p>Трёхмерные работы добавляют глубину и интерес к пространству. Небольшие скульптуры отлично смотрятся на полках и столах, создавая акценты в интерьере.</p>`,
    image: "/images/art-2.jpg",
    createdAt: new Date("2025-01-15T12:00:00Z"),
  },
  {
    title: "Современное искусство: тренды 2025 года",
    excerpt:
      "Что будет актуально в мире современного искусства в следующем году? Мы собрали главные тренды от ведущих галеристов.",
    content:
      "<p>Что будет актуально в мире современного искусства в следующем году? Мы собрали главные тренды от ведущих галеристов: возвращение к материальности, микс техник и смелые масштабы в интерьере.</p>",
    image: "/images/arch-about.jpg",
    createdAt: new Date("2024-12-28T12:00:00Z"),
  },
  {
    title: "Как правильно хранить и реставрировать картины",
    excerpt: "Советы по уходу за произведениями искусства от профессиональных реставраторов.",
    content:
      "<p>Советы по уходу за произведениями искусства от профессиональных реставраторов: избегайте прямого солнца, контролируйте влажность и доверяйте чистку только специалистам.</p>",
    image: "/images/art-8.jpg",
    createdAt: new Date("2024-12-10T12:00:00Z"),
  },
  {
    title: "История одной картины: от холста до коллекции",
    excerpt: "Путь художника от первого мазка до выставки в известной галерее.",
    content:
      "<p>Путь художника от первого мазка до выставки в известной галерее — история о терпении, мастерстве и вере в своё дело.</p>",
    image: "/images/art-7.jpg",
    createdAt: new Date("2024-12-02T12:00:00Z"),
  },
];

async function ensureAdminUser() {
  const [row] = await db.select({ c: count() }).from(users);
  if ((row?.c ?? 0) > 0) return;

  const hashed = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({
    id: randomUUID(),
    name: "Администратор",
    email: "admin@neo.gallery",
    password: hashed,
    role: "admin",
  });
}

async function seedArtworksIfEmpty() {
  const [row] = await db.select({ c: count() }).from(artworks);
  if ((row?.c ?? 0) > 0) return;

  const artists = new Map<string, string>();
  for (const art of mockArtworks) {
    if (!artists.has(art.artistId)) {
      artists.set(art.artistId, art.artistName ?? "Художник");
    }
  }

  for (const [id, name] of artists) {
    await db
      .insert(authors)
      .values({ id, name, bio: DEFAULT_AUTHOR_BIO })
      .onConflictDoNothing();
  }

  for (const art of mockArtworks) {
    await db.insert(artworks).values({
      id: art.id,
      title: art.title,
      price: art.price,
      image: art.image,
      category: art.category,
      available: art.available,
      artistId: art.artistId,
    });
  }
}

async function seedBlogIfEmpty() {
  const [row] = await db.select({ c: count() }).from(blogPosts);
  if ((row?.c ?? 0) > 0) return;

  const [admin] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"))
    .limit(1);

  let authorId = admin?.id;
  if (!authorId) {
    const [fallback] = await db.select({ id: users.id }).from(users).limit(1);
    authorId = fallback?.id;
  }
  if (!authorId) return;

  for (const post of mockPosts) {
    await db.insert(blogPosts).values({
      id: randomUUID(),
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      image: post.image,
      published: true,
      authorId,
      createdAt: post.createdAt,
    });
  }
}

export async function seedDatabaseIfEmpty() {
  await ensureAdminUser();
  await seedArtworksIfEmpty();
  await seedBlogIfEmpty();
}
