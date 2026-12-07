import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteImages } from "@/db/schema";
import { SITE_IMAGES, isSiteImageKey } from "@/lib/site-images";

export const dynamic = "force-dynamic";

// Public: serves the admin-uploaded image, or redirects to the built-in default.
export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!isSiteImageKey(key)) return NextResponse.json({ error: "not found" }, { status: 404 });
  const fallback = () => NextResponse.redirect(SITE_IMAGES[key].fallback, { status: 302, headers: { "cache-control": "no-cache" } });
  try {
    const [row] = await db.select().from(siteImages).where(eq(siteImages.key, key));
    if (!row) return fallback();
    const etag = `"${row.updatedAt.getTime()}"`;
    const headers = { etag, "cache-control": "public, no-cache" };
    if (req.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers });
    return new NextResponse(Buffer.from(row.data, "base64"), { headers: { ...headers, "content-type": row.mime } });
  } catch {
    return fallback();
  }
}
