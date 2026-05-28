import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { likes, artworks, authors } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      price: artworks.price,
      image: artworks.image,
      category: artworks.category,
      available: artworks.available,
      artistName: authors.name,
      artistId: artworks.artistId,
    })
    .from(likes)
    .innerJoin(artworks, eq(likes.artworkId, artworks.id))
    .innerJoin(authors, eq(artworks.artistId, authors.id))
    .where(and(eq(likes.userId, session.user.id), eq(artworks.available, true)));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { artworkId } = await req.json();
    if (!artworkId) {
      return NextResponse.json({ error: "artworkId required" }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: likes.id })
      .from(likes)
      .where(and(eq(likes.userId, session.user.id), eq(likes.artworkId, artworkId)))
      .limit(1);

    if (existing) {
      await db
        .delete(likes)
        .where(and(eq(likes.userId, session.user.id), eq(likes.artworkId, artworkId)));
      return NextResponse.json({ liked: false });
    }

    await db
      .insert(likes)
      .values({
        id: randomUUID(),
        userId: session.user.id,
        artworkId,
      })
      .onConflictDoNothing();

    return NextResponse.json({ liked: true });
  } catch (err) {
    console.error("favorites POST error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function HEAD() {
  return NextResponse.json({});
}
