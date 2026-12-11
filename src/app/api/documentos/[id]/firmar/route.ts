import { eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, documents } from "@/db/schema";
import {
  appUrl,
  notifyWebhook,
  sendAdminSignedEmail,
  sendClientConfirmationEmail,
} from "@/lib/mail";
import { documentToDTO } from "@/lib/serialize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/documentos/[token]/firmar — endpoint público de firma.
 * Guarda datos (si es Visita), la firma en Base64, timestamp exacto e IP,
 * bloquea el documento (FIRMADO) y dispara: correo al ADMIN + webhook + correo al cliente.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params; // el segmento es el token público (o el id)

  const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const row = await db.query.documents.findFirst({
    where: esUuid ? or(eq(documents.token, id), eq(documents.id, id)) : eq(documents.token, id),
  });
  if (!row) {
    return NextResponse.json({ error: "Documento no encontrado" }, { status: 404 });
  }
  if (row.estado === "FIRMADO") {
    return NextResponse.json(
      {
        error: "Este documento ya fue firmado",
        firmadoEn: row.firmadoEn?.toISOString() ?? null,
      },
      { status: 409 }
    );
  }

  let body: { firma?: unknown; datos?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const firma = typeof body.firma === "string" ? body.firma : "";
  if (!firma.startsWith("data:image/")) {
    return NextResponse.json({ error: "La firma es obligatoria" }, { status: 400 });
  }

  // Mezclar datos enviados (Visita: el cliente completa el formulario)
  const datos: Record<string, string> = { ...(row.datos ?? {}) };
  if (body.datos && typeof body.datos === "object") {
    for (const [k, v] of Object.entries(body.datos as Record<string, unknown>)) {
      if (typeof v === "string" && v.trim()) datos[k] = v.trim();
    }
  }

  if (row.tipo === "VISITA") {
    const requeridos = ["nombre_cliente", "dni", "correo", "telefono"];
    const faltan = requeridos.filter((k) => !datos[k]);
    if (faltan.length) {
      return NextResponse.json(
        { error: `Faltan datos obligatorios: ${faltan.join(", ")}` },
        { status: 400 }
      );
    }
  }

  // Evidencia de auditoría
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null;
  const userAgent = req.headers.get("user-agent") || null;
  const ahora = new Date();

  const [updated] = await db
    .update(documents)
    .set({
      estado: "FIRMADO",
      datos,
      firma,
      ip,
      userAgent,
      firmadoEn: ahora,
    })
    .where(eq(documents.id, row.id))
    .returning();

  await db.insert(auditLogs).values({
    documentoId: row.id,
    accion: "FIRMADO",
    detalle: { tipo: row.tipo, ip, userAgent, token: row.token },
    ip,
    userAgent,
  });

  const doc = documentToDTO(updated);
  const nombre = datos.nombre_cliente || datos.correo || "Cliente";
  const cachorro = datos.cachorro || null;

  // Notificaciones (no bloquean la respuesta de firma si fallan)
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail) {
      await sendAdminSignedEmail({ to: adminEmail, doc });
    } else {
      console.log("[mail] ADMIN_EMAIL no configurado; notificación al admin omitida.");
    }
    await notifyWebhook({
      tipo: row.tipo,
      tipoLabel: row.tipo === "VISITA" ? "Documento de Visita" : "Documento de Separación",
      documentoId: row.id,
      token: row.token,
      cliente: nombre,
      dni: datos.dni || null,
      cachorro,
      firmadoEn: ahora.toISOString(),
      ip,
      urlAdmin: `${appUrl()}/admin/documentos/${row.id}`,
      urlPublica: `${appUrl()}/firmar/${row.token}`,
    });
    if (datos.correo) {
      await sendClientConfirmationEmail({ to: datos.correo, nombre, doc });
    }
  } catch (err) {
    console.error("[notify] error en notificaciones post-firma:", err);
    await db.insert(auditLogs).values({
      documentoId: row.id,
      accion: "NOTIFY_ERROR",
      detalle: { error: String(err) },
    });
  }

  return NextResponse.json({ ok: true, document: doc });
}
