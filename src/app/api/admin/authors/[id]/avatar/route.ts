import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authors } from "@/lib/schema";
import { requireAdmin } from "@/lib/adminAuth";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { eq } from "drizzle-orm";

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const extByMime: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const [exists] = await db
    .select({ id: authors.id })
    .from(authors)
    .where(eq(authors.id, id))
    .limit(1);

  if (!exists) {
    return NextResponse.json({ error: "Автор не найден" }, { status: 404 });
  }

  const formData = await req.formData();
  const file = formData.get("avatar");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Файл не выбран" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Допустимы только JPG, PNG, WebP или GIF" },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Файл не больше 2 МБ" }, { status: 400 });
  }

  const ext = extByMime[file.type] ?? "jpg";
  const filename = `${id}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "author-avatars");

  await mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  const imageUrl = `/author-avatars/${filename}?v=${Date.now()}`;

  await db.update(authors).set({ image: imageUrl }).where(eq(authors.id, id));

  return NextResponse.json({ image: imageUrl });
}
