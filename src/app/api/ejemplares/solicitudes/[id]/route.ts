import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, documents, exemplars, reservationRequests, templates } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { sendClientSignEmail, sendReservationQueueEmail } from "@/lib/mail";
import { ensureDefaultTemplates } from "@/lib/seed";
import { documentToDTO, exemplarToDTO, reservationRequestToDTO } from "@/lib/serialize";
import { generateToken } from "@/lib/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VENTANA_ACTIVO_HORAS = 48;

/**
 * PATCH /api/ejemplares/solicitudes/[id] — acciones del admin sobre un turno:
 * - "APROBAR": genera el documento SEPARACION y lo envía al cliente para firmar.
 * - "AVANZAR_COLA": vence/cancela el turno actual y activa al siguiente en orden cronológico.
 */
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const solicitud = await db.query.reservationRequests.findFirst({
    where: eq(reservationRequests.id, id),
  });

  if (!solicitud) {
    return NextResponse.json({ error: "Solicitud no encontrada" }, { status: 404 });
  }

  const exemplar = await db.query.exemplars.findFirst({
    where: eq(exemplars.id, solicitud.exemplarId),
  });

  if (!exemplar) {
    return NextResponse.json({ error: "Ejemplar asociado no encontrado" }, { status: 404 });
  }

  let body: { accion?: string; motivo?: string; dni?: string; montoSeparacion?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  if (body.accion === "APROBAR") {
    const dniFinal = (body.dni || solicitud.dni || "").trim();
    if (!dniFinal) {
      return NextResponse.json(
        { error: "Se requiere el DNI del cliente para generar el acuerdo de separación" },
        { status: 400 }
      );
    }

    const montoSep = (body.montoSeparacion || exemplar.montoSeparacion || "").trim();

    await ensureDefaultTemplates();
    const plantilla = await db.query.templates.findFirst({
      where: eq(templates.tipo, "SEPARACION"),
    });

    const datos: Record<string, string> = {
      nombre_cliente: solicitud.nombreCliente,
      dni: dniFinal,
      correo: solicitud.email,
      telefono: solicitud.telefono,
      distrito: solicitud.distrito || "",
      cachorro: `${exemplar.nombre} (${exemplar.raza} - ${exemplar.color} - ${exemplar.sexo})`,
      precio_total: `${exemplar.moneda} ${exemplar.precioTotal}`,
      monto_separacion: `${exemplar.moneda} ${montoSep}`,
      codigo_turno: solicitud.codigo,
    };

    const token = generateToken();
    const [doc] = await db
      .insert(documents)
      .values({
        token,
        tipo: "SEPARACION",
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
      detalle: { tipo: "SEPARACION", desdeTurno: solicitud.codigo, datos },
    });

    const [updatedSolicitud] = await db
      .update(reservationRequests)
      .set({
        dni: dniFinal,
        estado: "SEPARACION_GENERADA",
        documentoId: doc.id,
        actualizadoEn: new Date(),
      })
      .where(eq(reservationRequests.id, solicitud.id))
      .returning();

    const [updatedExemplar] = await db
      .update(exemplars)
      .set({
        estado: "SEPARADO",
        bloqueadoHasta: null,
        actualizadoEn: new Date(),
      })
      .where(eq(exemplars.id, exemplar.id))
      .returning();

    try {
      await sendClientSignEmail({
        to: solicitud.email,
        nombre: solicitud.nombreCliente,
        tipo: "SEPARACION",
        token,
        cachorro: datos.cachorro,
      });
      await db.insert(auditLogs).values({
        documentoId: doc.id,
        accion: "EMAIL_ENVIADO",
        detalle: { to: solicitud.email, tipo: "SEPARACION" },
      });
    } catch (err) {
      console.error("[mail] error enviando contrato de separación:", err);
    }

    return NextResponse.json({
      ok: true,
      request: reservationRequestToDTO(updatedSolicitud, 1),
      document: documentToDTO(doc),
      exemplar: exemplarToDTO(updatedExemplar),
    });
  }

  if (body.accion === "AVANZAR_COLA") {
    const nuevoEstado = body.motivo === "VENCIDO" ? "VENCIDO" : "CANCELADO";

    await db
      .update(reservationRequests)
      .set({
        estado: nuevoEstado,
        expiraEn: null,
        actualizadoEn: new Date(),
      })
      .where(eq(reservationRequests.id, solicitud.id));

    const pendientes = await db
      .select()
      .from(reservationRequests)
      .where(eq(reservationRequests.exemplarId, exemplar.id))
      .orderBy(asc(reservationRequests.turnoNumero), asc(reservationRequests.creadoEn));

    const enEspera = pendientes.filter((r) => r.estado === "EN_ESPERA");
    const siguiente = enEspera[0] ?? null;

    if (siguiente) {
      const nuevaExpiracion = new Date(
        Date.now() + VENTANA_ACTIVO_HORAS * 60 * 60 * 1000
      );

      await db
        .update(reservationRequests)
        .set({
          estado: "ACTIVO",
          expiraEn: nuevaExpiracion,
          actualizadoEn: new Date(),
        })
        .where(eq(reservationRequests.id, siguiente.id));

      const [updatedExemplar] = await db
        .update(exemplars)
        .set({
          estado: "EN_PROCESO",
          bloqueadoHasta: nuevaExpiracion,
          actualizadoEn: new Date(),
        })
        .where(eq(exemplars.id, exemplar.id))
        .returning();

      try {
        await sendReservationQueueEmail({
          to: siguiente.email,
          nombre: siguiente.nombreCliente,
          codigo: siguiente.codigo,
          ejemplarNombre: exemplar.nombre,
          posicionCola: 1,
          esActivo: true,
          expiraEn: nuevaExpiracion.toISOString(),
          slugEjemplar: exemplar.slug,
        });
      } catch (err) {
        console.error("[mail] error notificando al siguiente turno:", err);
      }

      return NextResponse.json({
        ok: true,
        siguienteActivo: reservationRequestToDTO(siguiente, 1),
        exemplar: exemplarToDTO(updatedExemplar),
      });
    }

    const [updatedExemplar] = await db
      .update(exemplars)
      .set({
        estado: "DISPONIBLE",
        bloqueadoHasta: null,
        actualizadoEn: new Date(),
      })
      .where(eq(exemplars.id, exemplar.id))
      .returning();

    return NextResponse.json({
      ok: true,
      siguienteActivo: null,
      exemplar: exemplarToDTO(updatedExemplar),
    });
  }

  return NextResponse.json({ error: "Acción no soportada" }, { status: 400 });
}
