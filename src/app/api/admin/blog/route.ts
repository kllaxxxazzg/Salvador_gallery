import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/schema";
import { requireAdmin } from "@/lib/adminAuth";
import { toDateInput } from "@/lib/dateUtils";
import { randomUUID } from "crypto";
import { desc } from "drizzle-orm";

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select({
      id: blogPosts.id,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      image: blogPosts.image,
      published: blogPosts.published,
      created_at: blogPosts.createdAt,
    })
    .from(blogPosts)
    .orderBy(desc(blogPosts.createdAt));

  return NextResponse.json(
    rows.map((r) => ({ ...r, created_at: toDateInput(r.created_at) }))
  );
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const image = typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;
  const published = body.published !== false;

  if (!title || !excerpt || !content || !image) {
    return NextResponse.json(
      { error: "Заголовок, краткое описание, текст и фото обязательны" },
      { status: 400 }
    );
  }

  const id = randomUUID();
  await db.insert(blogPosts).values({
    id,
    title,
    excerpt,
    content,
    image,
    published,
    authorId: session.user.id,
  });

  return NextResponse.json({ id });
}
