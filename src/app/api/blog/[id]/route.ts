import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/schema";
import { formatBlogDate } from "@/lib/formatBlogDate";
import { toDateInput } from "@/lib/dateUtils";
import { and, eq } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [row] = await db
    .select({
      id: blogPosts.id,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      content: blogPosts.content,
      image: blogPosts.image,
      created_at: blogPosts.createdAt,
    })
    .from(blogPosts)
    .where(and(eq(blogPosts.id, id), eq(blogPosts.published, true)))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Статья не найдена" }, { status: 404 });
  }

  const createdAt = toDateInput(row.created_at);
  const { full: dateFull } = formatBlogDate(createdAt);

  return NextResponse.json({ ...row, created_at: createdAt, dateFull });
}
