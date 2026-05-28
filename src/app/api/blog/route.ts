import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/schema";
import { formatBlogDate } from "@/lib/formatBlogDate";
import { toDateInput } from "@/lib/dateUtils";
import { and, desc, eq, ilike } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const search = new URL(req.url).searchParams.get("search")?.trim() ?? "";

  const conditions = [eq(blogPosts.published, true)];
  if (search) {
    conditions.push(ilike(blogPosts.title, `%${search}%`));
  }

  const rows = await db
    .select({
      id: blogPosts.id,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      image: blogPosts.image,
      created_at: blogPosts.createdAt,
    })
    .from(blogPosts)
    .where(and(...conditions))
    .orderBy(desc(blogPosts.createdAt));

  return NextResponse.json(
    rows.map((row) => {
      const createdAt = toDateInput(row.created_at);
      const { date, year, full, month, day } = formatBlogDate(createdAt);
      return { ...row, created_at: createdAt, date, year, dateFull: full, month, day };
    })
  );
}
