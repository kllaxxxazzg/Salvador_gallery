import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, artworks, orders } from "@/lib/schema";
import { count } from "drizzle-orm";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session || role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [[usersRow], [artworksRow], [ordersRow]] = await Promise.all([
    db.select({ c: count() }).from(users),
    db.select({ c: count() }).from(artworks),
    db.select({ c: count() }).from(orders),
  ]);

  return NextResponse.json({
    usersCount: usersRow?.c ?? 0,
    artworksCount: artworksRow?.c ?? 0,
    ordersCount: ordersRow?.c ?? 0,
  });
}
