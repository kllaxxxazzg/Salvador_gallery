import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { cartItems, artworks, authors } from "@/lib/schema";
import { eq, and, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await db
      .select({
        cartItemId: cartItems.id,
        artworkId: cartItems.artworkId,
        title: artworks.title,
        price: artworks.price,
        image: artworks.image,
        available: artworks.available,
        medium: artworks.medium,
        category: artworks.category,
        artistName: authors.name,
      })
      .from(cartItems)
      .leftJoin(artworks, eq(cartItems.artworkId, artworks.id))
      .leftJoin(authors, eq(artworks.artistId, authors.id))
      .where(eq(cartItems.userId, session.user.id))
      .orderBy(desc(cartItems.createdAt));

    return NextResponse.json(rows);
  } catch (err) {
    console.error("cart GET error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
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
      .select({ id: cartItems.id })
      .from(cartItems)
      .where(
        and(eq(cartItems.userId, session.user.id), eq(cartItems.artworkId, artworkId))
      )
      .limit(1);

    if (existing) {
      return NextResponse.json({ added: false, message: "Already in cart" });
    }

    await db
      .insert(cartItems)
      .values({
        id: randomUUID(),
        userId: session.user.id,
        artworkId,
        quantity: 1,
      })
      .onConflictDoNothing();

    return NextResponse.json({ added: true });
  } catch (err) {
    console.error("cart POST error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { artworkId } = await req.json();
    if (!artworkId) {
      return NextResponse.json({ error: "artworkId required" }, { status: 400 });
    }

    await db
      .delete(cartItems)
      .where(
        and(eq(cartItems.userId, session.user.id), eq(cartItems.artworkId, artworkId))
      );

    return NextResponse.json({ removed: true });
  } catch (err) {
    console.error("cart DELETE error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
