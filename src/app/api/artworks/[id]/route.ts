import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { artworks, authors, likes } from "@/lib/schema";
import { eq, count, and } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [artwork] = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      description: artworks.description,
      price: artworks.price,
      image: artworks.image,
      category: artworks.category,
      style: artworks.style,
      medium: artworks.medium,
      size: artworks.size,
      year: artworks.year,
      available: artworks.available,
      views: artworks.views,
      createdAt: artworks.createdAt,
      artistName: authors.name,
      artistImage: authors.image,
      artistBio: authors.bio,
      artistId: authors.id,
    })
    .from(artworks)
    .leftJoin(authors, eq(artworks.artistId, authors.id))
    .where(and(eq(artworks.id, id), eq(artworks.available, true)))
    .limit(1);

  if (!artwork) return NextResponse.json({ error: "Не найдено" }, { status: 404 });

  const [likesCount] = await db
    .select({ count: count() })
    .from(likes)
    .where(eq(likes.artworkId, id));

  return NextResponse.json({ ...artwork, likesCount: likesCount?.count ?? 0 });
}
