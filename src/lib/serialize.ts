import type {
  AuditLogRow,
  DocumentRow,
  ExemplarRow,
  ReservationRequestRow,
  TemplateRow,
} from "@/db/schema";
import type {
  AuditLogDTO,
  DocumentDTO,
  ExemplarDTO,
  ReservationRequestDTO,
  TemplateDTO,
} from "./types";

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

export function documentToDTO(r: DocumentRow): DocumentDTO {
  return {
    id: r.id,
    token: r.token,
    tipo: r.tipo,
    estado: r.estado,
    datos: r.datos ?? {},
    firma: r.firma,
    ip: r.ip,
    userAgent: r.userAgent,
    firmadoEn: iso(r.firmadoEn),
    enviadoEn: iso(r.enviadoEn),
    creadoEn: r.creadoEn.toISOString(),
    plantillaTitulo: r.plantillaTitulo,
    plantillaContenido: r.plantillaContenido,
  };
}

export function templateToDTO(r: TemplateRow): TemplateDTO {
  return {
    id: r.id,
    tipo: r.tipo,
    titulo: r.titulo,
    contenido: r.contenido,
    actualizadoEn: r.actualizadoEn.toISOString(),
  };
}

export function auditLogToDTO(r: AuditLogRow): AuditLogDTO {
  return {
    id: r.id,
    accion: r.accion,
    detalle: r.detalle ?? null,
    ip: r.ip,
    creadoEn: r.creadoEn.toISOString(),
  };
}

export function exemplarToDTO(r: ExemplarRow): ExemplarDTO {
  return {
    id: r.id,
    slug: r.slug,
    nombre: r.nombre,
    raza: r.raza,
    sexo: r.sexo,
    color: r.color,
    fechaNacimiento: r.fechaNacimiento,
    descripcion: r.descripcion,
    precioTotal: r.precioTotal,
    montoSeparacion: r.montoSeparacion,
    moneda: r.moneda,
    multimedia: r.multimedia ?? [],
    estado: r.estado,
    bloqueadoHasta: iso(r.bloqueadoHasta),
    creadoEn: r.creadoEn.toISOString(),
    actualizadoEn: r.actualizadoEn.toISOString(),
  };
}

export function reservationRequestToDTO(
  r: ReservationRequestRow,
  posicionCola = 1
): ReservationRequestDTO {
  return {
    id: r.id,
    codigo: r.codigo,
    turnoNumero: r.turnoNumero,
    posicionCola,
    exemplarId: r.exemplarId,
    nombreCliente: r.nombreCliente,
    dni: r.dni ?? "",
    telefono: r.telefono,
    email: r.email,
    distrito: r.distrito ?? "",
    notas: r.notas ?? "",
    estado: r.estado,
    expiraEn: iso(r.expiraEn),
    documentoId: r.documentoId,
    ip: r.ip,
    userAgent: r.userAgent,
    creadoEn: r.creadoEn.toISOString(),
  };
}
