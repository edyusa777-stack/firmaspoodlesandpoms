import { NextRequest, NextResponse } from "next/server";
import { getMediaBucket } from "@/lib/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/media/[...key] — sirve archivos multimedia almacenados en Cloudflare R2.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key: parts } = await context.params;
  const key = (parts ?? []).join("/").replace(/\.\./g, "");

  if (!key || !key.startsWith("ejemplares/")) {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }

  const bucket = await getMediaBucket();
  if (!bucket) {
    return NextResponse.json({ error: "Almacenamiento no disponible" }, { status: 500 });
  }

  const obj = await bucket.get(key);
  if (!obj || !obj.body) {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }

  const contentType = obj.httpMetadata?.contentType || "application/octet-stream";

  return new NextResponse(obj.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
