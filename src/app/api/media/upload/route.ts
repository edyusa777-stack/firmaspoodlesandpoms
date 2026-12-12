import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { buildMediaKey, getMediaBucket, resolveMediaKind } from "@/lib/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/media/upload — sube una foto o video a Cloudflare R2 (solo admin).
 * Espera `multipart/form-data` con campo `file` y opcionalmente `slug`.
 */
export async function POST(req: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const bucket = await getMediaBucket();
  if (!bucket) {
    return NextResponse.json(
      { error: "Bucket MEDIA_BUCKET no disponible en este entorno" },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Formulario inválido" }, { status: 400 });
  }

  const rawFile = formData.get("file");
  if (!(rawFile instanceof File)) {
    return NextResponse.json({ error: "Debes adjuntar un archivo en 'file'" }, { status: 400 });
  }

  const kind = resolveMediaKind(rawFile.type);
  if (!kind) {
    return NextResponse.json(
      { error: "Formato no permitido. Usa JPG, PNG, WEBP, GIF, MP4, WEBM o MOV" },
      { status: 400 }
    );
  }

  if (rawFile.size <= 0 || rawFile.size > kind.maxBytes) {
    const maxMb = Math.round(kind.maxBytes / (1024 * 1024));
    return NextResponse.json(
      { error: `El archivo excede el límite permitido de ${maxMb} MB` },
      { status: 400 }
    );
  }

  const slugInput = typeof formData.get("slug") === "string" ? String(formData.get("slug")) : "ejemplar";
  const key = buildMediaKey(slugInput, kind.ext);
  const buffer = await rawFile.arrayBuffer();

  await bucket.put(key, buffer, {
    httpMetadata: {
      contentType: rawFile.type,
      cacheControl: "public, max-age=31536000, immutable",
    },
    customMetadata: {
      tipo: kind.tipo,
      nombreOriginal: rawFile.name.slice(0, 120),
    },
  });

  const url = `/api/media/${key}`;

  return NextResponse.json(
    {
      ok: true,
      item: {
        url,
        key,
        tipo: kind.tipo,
        orden: 0,
      },
    },
    { status: 201 }
  );
}
