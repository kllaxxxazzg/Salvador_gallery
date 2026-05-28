import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, users } from "@/lib/schema";
import { toDateInput } from "@/lib/dateUtils";
import { desc, eq } from "drizzle-orm";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session || role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select({
      id: orders.id,
      total: orders.total,
      status: orders.status,
      created_at: orders.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(orders)
    .leftJoin(users, eq(orders.userId, users.id))
    .orderBy(desc(orders.createdAt));

  return NextResponse.json(
    rows.map((r) => ({ ...r, created_at: toDateInput(r.created_at) }))
  );
}
