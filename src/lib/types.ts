export type DocumentType = "VISITA" | "SEPARACION";
export type DocumentStatus = "PENDIENTE" | "FIRMADO";

export const DOCUMENT_TYPES: DocumentType[] = ["VISITA", "SEPARACION"];

export const TIPO_LABEL: Record<DocumentType, string> = {
  VISITA: "Documento de Visita",
  SEPARACION: "Documento de Separación",
};

/** Claves canónicas usadas en `documents.datos` y en las variables {{...}} de las plantillas. */
export const CAMPOS_VISITA = [
  "nombre_cliente",
  "dni",
  "telefono",
  "correo",
  "fecha_visita",
  "cachorro",
] as const;

export const CAMPOS_SEPARACION = [
  "nombre_cliente",
  "dni",
  "correo",
  "telefono",
  "cachorro",
  "raza",
  "monto_separacion",
  "saldo_pendiente",
  "fecha_limite",
  "observaciones",
] as const;

export interface DocumentDTO {
  id: string;
  token: string;
  tipo: DocumentType;
  estado: DocumentStatus;
  datos: Record<string, string>;
  firma: string | null;
  ip: string | null;
  userAgent: string | null;
  firmadoEn: string | null;
  enviadoEn: string | null;
  creadoEn: string;
  plantillaTitulo: string;
  plantillaContenido: string;
}

export interface TemplateDTO {
  id: string;
  tipo: DocumentType;
  titulo: string;
  contenido: string;
  actualizadoEn: string;
}

export interface AuditLogDTO {
  id: string;
  accion: string;
  detalle: Record<string, unknown> | null;
  ip: string | null;
  creadoEn: string;
}
