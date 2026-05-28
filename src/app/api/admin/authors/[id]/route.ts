import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authors, artworks } from "@/lib/schema";
import { requireAdmin } from "@/lib/adminAuth";
import { count, eq } from "drizzle-orm";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  const updates: Partial<typeof authors.$inferInsert> = {};

  if (typeof body.name === "string" && body.name.trim()) {
    updates.name = body.name.trim();
  }
  if (typeof body.bio === "string") {
    updates.bio = body.bio.trim() || null;
  }
  if (typeof body.image === "string") {
    updates.image = body.image.trim() || null;
  }

  if (!Object.keys(updates).length) {
    return NextResponse.json({ error: "Нечего обновлять" }, { status: 400 });
  }

  const updated = await db
    .update(authors)
    .set(updates)
    .where(eq(authors.id, id))
    .returning({ id: authors.id });

  if (!updated.length) {
    return NextResponse.json({ error: "Автор не найден" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const [row] = await db
    .select({ c: count() })
    .from(artworks)
    .where(eq(artworks.artistId, id));

  if ((row?.c ?? 0) > 0) {
    return NextResponse.json(
      { error: "Сначала удалите или переназначьте работы этого автора" },
      { status: 400 }
    );
  }

  await db.delete(authors).where(eq(authors.id, id));
  return NextResponse.json({ ok: true });
}
