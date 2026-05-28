import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authors, artworks } from "@/lib/schema";
import { sql, asc } from "drizzle-orm";

export async function GET() {
  const rows = await db
    .select({
      id: authors.id,
      name: authors.name,
      image: authors.image,
      bio: authors.bio,
      artworksCount: sql<number>`count(${artworks.id})::int`.as("artworksCount"),
    })
    .from(authors)
    .leftJoin(
      artworks,
      sql`${artworks.artistId} = ${authors.id} AND ${artworks.available} = true`
    )
    .groupBy(authors.id, authors.name, authors.image, authors.bio)
    .orderBy(asc(authors.name));

  return NextResponse.json(rows);
}
