import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { likes } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({ artworkId: likes.artworkId })
    .from(likes)
    .where(eq(likes.userId, session.user.id));

  return NextResponse.json(rows.map((r) => r.artworkId));
}
