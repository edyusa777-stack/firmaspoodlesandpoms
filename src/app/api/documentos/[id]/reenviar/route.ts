import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, documents } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { sendClientSignEmail } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/documentos/[id]/reenviar — reenvía el correo con el enlace de firma (admin). */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await ctx.params;
  const row = await db.query.documents.findFirst({
    where: eq(documents.id, id),
  });
  if (!row) return NextResponse.json({ error: "Documento no encontrado" }, { status: 404 });
  if (row.estado === "FIRMADO") {
    return NextResponse.json({ error: "El documento ya está firmado" }, { status: 409 });
  }
  const email = row.datos.correo || row.datos.email;
  if (!email) {
    return NextResponse.json({ error: "El documento no tiene correo asociado" }, { status: 400 });
  }

  try {
    await sendClientSignEmail({
      to: email,
      nombre: row.datos.nombre_cliente || email,
      tipo: row.tipo,
      token: row.token,
      cachorro: row.datos.cachorro || null,
    });
  } catch (err) {
    console.error("[mail] error reenviando correo:", err);
    return NextResponse.json({ error: "No se pudo enviar el correo" }, { status: 502 });
  }

  await db.update(documents).set({ enviadoEn: new Date() }).where(eq(documents.id, row.id));
  await db.insert(auditLogs).values({
    documentoId: row.id,
    accion: "EMAIL_REENVIADO",
    detalle: { to: email },
  });

  return NextResponse.json({ ok: true });
}
