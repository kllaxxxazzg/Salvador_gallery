import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/schema";
import { requireAdmin } from "@/lib/adminAuth";
import { toDateInput } from "@/lib/dateUtils";
import { eq } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const [row] = await db
    .select({
      id: blogPosts.id,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      content: blogPosts.content,
      image: blogPosts.image,
      published: blogPosts.published,
      created_at: blogPosts.createdAt,
    })
    .from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Не найдено" }, { status: 404 });

  return NextResponse.json({ ...row, created_at: toDateInput(row.created_at) });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  const updates: Partial<typeof blogPosts.$inferInsert> = {};

  if (body.title !== undefined) updates.title = String(body.title).trim();
  if (body.excerpt !== undefined) updates.excerpt = String(body.excerpt).trim();
  if (body.content !== undefined) updates.content = String(body.content).trim();
  if (body.image !== undefined) updates.image = body.image || null;
  if (body.published !== undefined) updates.published = Boolean(body.published);

  if (!Object.keys(updates).length) {
    return NextResponse.json({ error: "Нечего обновлять" }, { status: 400 });
  }

  const updated = await db
    .update(blogPosts)
    .set(updates)
    .where(eq(blogPosts.id, id))
    .returning({ id: blogPosts.id });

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
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
  return NextResponse.json({ ok: true });
}
