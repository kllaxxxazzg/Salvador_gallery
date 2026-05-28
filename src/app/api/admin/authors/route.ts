import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authors, artworks } from "@/lib/schema";
import { requireAdmin } from "@/lib/adminAuth";
import { DEFAULT_AUTHOR_BIO } from "@/lib/authors";
import { toDateInput } from "@/lib/dateUtils";
import { randomUUID } from "crypto";
import { desc, sql } from "drizzle-orm";

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select({
      id: authors.id,
      name: authors.name,
      image: authors.image,
      bio: authors.bio,
      created_at: authors.createdAt,
      artworksCount: sql<number>`count(${artworks.id})::int`.as("artworksCount"),
    })
    .from(authors)
    .leftJoin(artworks, sql`${artworks.artistId} = ${authors.id}`)
    .groupBy(authors.id, authors.name, authors.image, authors.bio, authors.createdAt)
    .orderBy(desc(authors.createdAt));

  return NextResponse.json(
    rows.map((r) => ({ ...r, created_at: toDateInput(r.created_at) }))
  );
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const bio =
    typeof body.bio === "string" && body.bio.trim()
      ? body.bio.trim()
      : DEFAULT_AUTHOR_BIO;
  const image = typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;

  if (!name) {
    return NextResponse.json({ error: "Укажите имя автора" }, { status: 400 });
  }

  const id = randomUUID();
  await db.insert(authors).values({ id, name, image, bio });

  return NextResponse.json({ id, name, image, bio });
}
