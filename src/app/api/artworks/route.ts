import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { artworks, authors } from "@/lib/schema";
import { eq, desc, like, and } from "drizzle-orm";

const publishedOnly = eq(artworks.available, true);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  const conditions = [publishedOnly];
  if (category && category !== "all") conditions.push(eq(artworks.category, category));
  if (search) conditions.push(like(artworks.title, `%${search}%`));

  const rows = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      price: artworks.price,
      image: artworks.image,
      category: artworks.category,
      available: artworks.available,
      createdAt: artworks.createdAt,
      artistName: authors.name,
      artistId: authors.id,
    })
    .from(artworks)
    .leftJoin(authors, eq(artworks.artistId, authors.id))
    .where(and(...conditions))
    .orderBy(desc(artworks.createdAt));

  return NextResponse.json(rows);
}
