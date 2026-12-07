import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteImages } from "@/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import { MAX_IMAGE_BYTES, isSiteImageKey } from "@/lib/site-images";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await db.select({ key: siteImages.key, updatedAt: siteImages.updatedAt }).from(siteImages);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const key = String(body?.key ?? "");
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(body?.dataUrl ?? ""));
  if (!isSiteImageKey(key) || !m) return NextResponse.json({ error: "صورة غير صالحة (JPG أو PNG أو WebP فقط)." }, { status: 400 });
  if (Buffer.byteLength(m[2], "base64") > MAX_IMAGE_BYTES) return NextResponse.json({ error: "الصورة كبيرة جدًا (الحد 2 ميجابايت)." }, { status: 413 });
  const values = { mime: m[1], data: m[2], updatedAt: new Date() };
  await db.insert(siteImages).values({ key, ...values }).onConflictDoUpdate({ target: siteImages.key, set: values });
  return NextResponse.json({ ok: true });
}

// Restore the built-in default image.
export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const key = new URL(req.url).searchParams.get("key") ?? "";
  if (!isSiteImageKey(key)) return NextResponse.json({ error: "bad key" }, { status: 400 });
  await db.delete(siteImages).where(eq(siteImages.key, key));
  return NextResponse.json({ ok: true });
}
