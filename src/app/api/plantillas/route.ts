import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { ensureDefaultTemplates } from "@/lib/seed";
import { templateToDTO } from "@/lib/serialize";
import { DOCUMENT_TYPES, type DocumentType } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/plantillas — devuelve ambas plantillas (VISITA y SEPARACION). */
export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  await ensureDefaultTemplates();
  const rows = await db.select().from(templates);
  return NextResponse.json({ templates: rows.map(templateToDTO) });
}

/** PUT /api/plantillas — actualiza (o crea) la plantilla de un tipo. Body: { tipo, titulo, contenido } */
export async function PUT(req: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: { tipo?: unknown; titulo?: unknown; contenido?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const tipo = body.tipo as DocumentType;
  if (!DOCUMENT_TYPES.includes(tipo)) {
    return NextResponse.json({ error: "Tipo de plantilla inválido" }, { status: 400 });
  }
  const contenido = typeof body.contenido === "string" ? body.contenido : "";
  const titulo = typeof body.titulo === "string" && body.titulo.trim() ? body.titulo.trim() : "";
  if (!contenido.trim()) {
    return NextResponse.json({ error: "El contenido de la plantilla no puede estar vacío" }, { status: 400 });
  }

  const existing = await db.query.templates.findFirst({ where: eq(templates.tipo, tipo) });
  let row;
  if (existing) {
    [row] = await db
      .update(templates)
      .set({
        titulo: titulo || existing.titulo,
        contenido,
        actualizadoEn: new Date(),
      })
      .where(eq(templates.tipo, tipo))
      .returning();
  } else {
    [row] = await db
      .insert(templates)
      .values({ tipo, titulo: titulo || tipo, contenido })
      .returning();
  }

  return NextResponse.json({ ok: true, template: templateToDTO(row) });
}
