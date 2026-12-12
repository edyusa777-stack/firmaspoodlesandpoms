import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { exemplars, reservationRequests } from "@/db/schema";
import { sendReservationQueueEmail } from "@/lib/mail";
import { exemplarToDTO, reservationRequestToDTO } from "@/lib/serialize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VENTANA_ACTIVO_HORAS = 48;

function makeCodigoTurno(): string {
  const randomPart = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(2, 6);
  const timePart = Date.now().toString(36).toUpperCase().slice(-3);
  return `TRN-${timePart}${randomPart}`;
}

function getClientIp(req: NextRequest): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || null;
  return req.headers.get("x-real-ip")?.trim() || null;
}

/**
 * GET /api/ejemplares/[slug]/solicitar — devuelve el ejemplar y el estado de la cola cronológica.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const exemplar = await db.query.exemplars.findFirst({
    where: eq(exemplars.slug, slug),
  });

  if (!exemplar) {
    return NextResponse.json({ error: "Ejemplar no encontrado" }, { status: 404 });
  }

  const colaRows = await db
    .select()
    .from(reservationRequests)
    .where(eq(reservationRequests.exemplarId, exemplar.id))
    .orderBy(asc(reservationRequests.turnoNumero), asc(reservationRequests.creadoEn));

  const colaActiva = colaRows.filter(
    (r) => r.estado === "ACTIVO" || r.estado === "EN_ESPERA"
  );

  const dtoCola = colaActiva.map((row, idx) =>
    reservationRequestToDTO(row, idx + 1)
  );

  return NextResponse.json({
    exemplar: exemplarToDTO(exemplar),
    turnoActivo: dtoCola.find((t) => t.estado === "ACTIVO") ?? null,
    cola: dtoCola,
    totalEnCola: dtoCola.length,
  });
}

/**
 * POST /api/ejemplares/[slug]/solicitar — registra al interesado en orden cronológico.
 * Si no hay turno ACTIVO, le asigna ACTIVO con ventana de prioridad; si ya hay uno, queda EN_ESPERA.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const exemplar = await db.query.exemplars.findFirst({
    where: eq(exemplars.slug, slug),
  });

  if (!exemplar) {
    return NextResponse.json({ error: "Ejemplar no encontrado" }, { status: 404 });
  }

  if (exemplar.estado === "RESERVADO" || exemplar.estado === "ENTREGADO") {
    return NextResponse.json(
      { error: "Este ejemplar ya está reservado o entregado y no admite nuevas solicitudes" },
      { status: 409 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const nombreCliente =
    typeof body.nombreCliente === "string" ? body.nombreCliente.trim() : "";
  const dni = typeof body.dni === "string" ? body.dni.trim() : "";
  const telefono = typeof body.telefono === "string" ? body.telefono.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const distrito = typeof body.distrito === "string" ? body.distrito.trim() : "";
  const notas = typeof body.notas === "string" ? body.notas.trim() : "";

  if (!nombreCliente || !telefono || !email) {
    return NextResponse.json(
      { error: "Completa al menos tu nombre completo, teléfono y correo electrónico" },
      { status: 400 }
    );
  }

  const existentes = await db
    .select()
    .from(reservationRequests)
    .where(eq(reservationRequests.exemplarId, exemplar.id))
    .orderBy(asc(reservationRequests.turnoNumero), asc(reservationRequests.creadoEn));

  const duplicado = existentes.find(
    (r) =>
      (r.estado === "ACTIVO" || r.estado === "EN_ESPERA") &&
      r.email.toLowerCase() === email
  );
  if (duplicado) {
    return NextResponse.json(
      {
        error: `Ya tienes un turno registrado para este ejemplar (${duplicado.codigo}, turno #${duplicado.turnoNumero})`,
      },
      { status: 409 }
    );
  }

  const maxTurno = existentes.reduce((acc, r) => Math.max(acc, r.turnoNumero), 0);
  const siguienteTurno = maxTurno + 1;

  const tieneActivo = existentes.some((r) => r.estado === "ACTIVO");
  const esActivo = !tieneActivo;
  const estadoTurno = esActivo ? "ACTIVO" : "EN_ESPERA";
  const expiraEn = esActivo
    ? new Date(Date.now() + VENTANA_ACTIVO_HORAS * 60 * 60 * 1000)
    : null;

  const [created] = await db
    .insert(reservationRequests)
    .values({
      codigo: makeCodigoTurno(),
      turnoNumero: siguienteTurno,
      exemplarId: exemplar.id,
      nombreCliente,
      dni: dni || null,
      telefono,
      email,
      distrito: distrito || null,
      notas: notas || null,
      estado: estadoTurno,
      expiraEn,
      documentoId: null,
      ip: getClientIp(req),
      userAgent: req.headers.get("user-agent")?.slice(0, 300) || null,
    })
    .returning();

  const enEsperaAntes = existentes.filter(
    (r) => r.estado === "ACTIVO" || r.estado === "EN_ESPERA"
  );
  const posicionCola = enEsperaAntes.length + 1;

  if (esActivo) {
    await db
      .update(exemplars)
      .set({
        estado: "EN_PROCESO",
        bloqueadoHasta: expiraEn,
        actualizadoEn: new Date(),
      })
      .where(eq(exemplars.id, exemplar.id));
  }

  try {
    await sendReservationQueueEmail({
      to: email,
      nombre: nombreCliente,
      codigo: created.codigo,
      ejemplarNombre: exemplar.nombre,
      posicionCola,
      esActivo,
      expiraEn: expiraEn ? expiraEn.toISOString() : null,
      slugEjemplar: exemplar.slug,
    });
  } catch (err) {
    console.error("[mail] error enviando correo de turno:", err);
  }

  const colaActualizada = await db
    .select()
    .from(reservationRequests)
    .where(eq(reservationRequests.exemplarId, exemplar.id))
    .orderBy(asc(reservationRequests.turnoNumero), asc(reservationRequests.creadoEn));

  const colaActiva = colaActualizada.filter(
    (r) => r.estado === "ACTIVO" || r.estado === "EN_ESPERA"
  );

  return NextResponse.json(
    {
      ok: true,
      request: reservationRequestToDTO(created, posicionCola),
      cola: colaActiva.map((row, idx) => reservationRequestToDTO(row, idx + 1)),
    },
    { status: 201 }
  );
}
