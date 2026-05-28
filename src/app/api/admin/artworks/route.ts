import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artworks, authors } from "@/lib/schema";
import { toDateInput } from "@/lib/dateUtils";
import { randomUUID } from "crypto";
import { desc, eq } from "drizzle-orm";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session || role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      price: artworks.price,
      image: artworks.image,
      category: artworks.category,
      available: artworks.available,
      created_at: artworks.createdAt,
      artistName: authors.name,
    })
    .from(artworks)
    .leftJoin(authors, eq(artworks.artistId, authors.id))
    .orderBy(desc(artworks.createdAt));

  return NextResponse.json(
    rows.map((r) => ({ ...r, created_at: toDateInput(r.created_at) }))
  );
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { title, description, price, image, category, style, medium, size, year, authorId } = body;
  if (!title || !price || !image || !category || !authorId) {
    return NextResponse.json(
      { error: "title, price, image, category, authorId required" },
      { status: 400 }
    );
  }

  const [author] = await db
    .select({ id: authors.id })
    .from(authors)
    .where(eq(authors.id, authorId))
    .limit(1);

  if (!author) {
    return NextResponse.json({ error: "Автор не найден" }, { status: 400 });
  }

  const id = randomUUID();
  await db.insert(artworks).values({
    id,
    title,
    description: description ?? null,
    price,
    image,
    category,
    style: style ?? null,
    medium: medium ?? null,
    size: size ?? null,
    year: year ?? null,
    available: true,
    views: 0,
    artistId: authorId,
  });

  return NextResponse.json({ id });
}
