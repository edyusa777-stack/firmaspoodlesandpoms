import { and, desc, eq, type SQL } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, documents } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { sendClientSignEmail } from "@/lib/mail";
import { ensureDefaultTemplates } from "@/lib/seed";
import { documentToDTO } from "@/lib/serialize";
import { generateToken } from "@/lib/tokens";
import { templates } from "@/db/schema";
import { DOCUMENT_TYPES, type DocumentType } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sanitizeDatos(input: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (input && typeof input === "object") {
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (typeof v === "string" && v.trim()) out[k] = v.trim();
    }
  }
  return out;
}

/** GET /api/documentos?tipo=VISITA&estado=PENDIENTE — listado para el dashboard (admin). */
export async function GET(req: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const sp = req.nextUrl.searchParams;
  const tipo = sp.get("tipo");
  const estado = sp.get("estado");
  const conditions: SQL[] = [];
  if (tipo === "VISITA" || tipo === "SEPARACION") conditions.push(eq(documents.tipo, tipo));
  if (estado === "PENDIENTE" || estado === "FIRMADO") conditions.push(eq(documents.estado, estado));

  const rows = await db
    .select()
    .from(documents)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(documents.creadoEn))
    .limit(300);

  return NextResponse.json({ documents: rows.map(documentToDTO) });
}

/**
 * POST /api/documentos — crea un documento (VISITA o SEPARACION), toma snapshot
 * de la plantilla vigente, genera el token único y envía el correo al cliente.
 */
export async function POST(req: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: { tipo?: unknown; datos?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const tipo = body.tipo as DocumentType;
  if (!DOCUMENT_TYPES.includes(tipo)) {
    return NextResponse.json({ error: "Tipo de documento inválido" }, { status: 400 });
  }
  const datos = sanitizeDatos(body.datos);
  if (tipo === "VISITA" && !datos.correo && !datos.email) {
    return NextResponse.json(
      { error: "Para una Visita se requiere el correo del visitante" },
      { status: 400 }
    );
  }
  if (tipo === "SEPARACION") {
    const requeridos = ["nombre_cliente", "dni", "correo", "telefono", "cachorro", "monto_separacion"];
    const faltan = requeridos.filter((k) => !datos[k]);
    if (faltan.length) {
      return NextResponse.json(
        { error: `Faltan datos del acuerdo: ${faltan.join(", ")}` },
        { status: 400 }
      );
    }
  }

  await ensureDefaultTemplates();
  const plantilla = await db.query.templates.findFirst({ where: eq(templates.tipo, tipo) });

  const token = generateToken();
  const [doc] = await db
    .insert(documents)
    .values({
      token,
      tipo,
      estado: "PENDIENTE",
      datos,
      plantillaTitulo: plantilla?.titulo ?? "",
      plantillaContenido: plantilla?.contenido ?? "",
      enviadoEn: new Date(),
    })
    .returning();

  await db.insert(auditLogs).values({
    documentoId: doc.id,
    accion: "CREADO",
    detalle: { tipo, datos },
  });

  const emailCliente = datos.correo || datos.email || "";
  if (emailCliente) {
    try {
      await sendClientSignEmail({
        to: emailCliente,
        nombre: datos.nombre_cliente || emailCliente,
        tipo,
        token,
        cachorro: datos.cachorro || null,
      });
      await db.insert(auditLogs).values({
        documentoId: doc.id,
        accion: "EMAIL_ENVIADO",
        detalle: { to: emailCliente, tipo },
      });
    } catch (err) {
      console.error("[mail] error enviando correo al cliente:", err);
      await db.insert(auditLogs).values({
        documentoId: doc.id,
        accion: "EMAIL_ERROR",
        detalle: { to: emailCliente, error: String(err) },
      });
    }
  }

  return NextResponse.json({ ok: true, document: documentToDTO(doc) }, { status: 201 });
}
