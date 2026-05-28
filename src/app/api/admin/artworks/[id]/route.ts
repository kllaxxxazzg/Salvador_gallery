import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { artworks, authors } from "@/lib/schema";
import { requireAdmin } from "@/lib/adminAuth";
import { eq } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const [row] = await db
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
      artistId: artworks.artistId,
      artistName: authors.name,
    })
    .from(artworks)
    .leftJoin(authors, eq(artworks.artistId, authors.id))
    .where(eq(artworks.id, id))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Не найдено" }, { status: 404 });

  return NextResponse.json(row);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  const updates: Partial<typeof artworks.$inferInsert> = {};

  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description || null;
  if (body.price !== undefined) updates.price = body.price;
  if (body.image !== undefined) updates.image = body.image;
  if (body.category !== undefined) updates.category = body.category;
  if (body.style !== undefined) updates.style = body.style || null;
  if (body.medium !== undefined) updates.medium = body.medium || null;
  if (body.size !== undefined) updates.size = body.size || null;
  if (body.year !== undefined) updates.year = body.year ?? null;

  if (body.authorId !== undefined) {
    const [author] = await db
      .select({ id: authors.id })
      .from(authors)
      .where(eq(authors.id, body.authorId))
      .limit(1);
    if (!author) {
      return NextResponse.json({ error: "Автор не найден" }, { status: 400 });
    }
    updates.artistId = body.authorId;
  }

  if (!Object.keys(updates).length) {
    return NextResponse.json({ error: "Нечего обновлять" }, { status: 400 });
  }

  const updated = await db
    .update(artworks)
    .set(updates)
    .where(eq(artworks.id, id))
    .returning({ id: artworks.id });

  if (!updated.length) {
    return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await db.delete(artworks).where(eq(artworks.id, id));
  return NextResponse.json({ ok: true });
}
