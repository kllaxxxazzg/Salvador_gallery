import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authors, artworks } from "@/lib/schema";
import { and, desc, eq } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [author] = await db
    .select({
      id: authors.id,
      name: authors.name,
      image: authors.image,
      bio: authors.bio,
    })
    .from(authors)
    .where(eq(authors.id, id))
    .limit(1);

  if (!author) {
    return NextResponse.json({ error: "Автор не найден" }, { status: 404 });
  }

  const artworkRows = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      price: artworks.price,
      image: artworks.image,
      category: artworks.category,
      available: artworks.available,
      medium: artworks.medium,
    })
    .from(artworks)
    .where(and(eq(artworks.artistId, id), eq(artworks.available, true)))
    .orderBy(desc(artworks.createdAt));

  return NextResponse.json({ ...author, artworks: artworkRows });
}
