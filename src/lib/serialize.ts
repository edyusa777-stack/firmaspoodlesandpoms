import type { AuditLogRow, DocumentRow, TemplateRow } from "@/db/schema";
import type { AuditLogDTO, DocumentDTO, TemplateDTO } from "./types";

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
