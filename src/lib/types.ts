export type DocumentType = "VISITA" | "SEPARACION";
export type DocumentStatus = "PENDIENTE" | "FIRMADO";

export type ExemplarStatus = "DISPONIBLE" | "EN_PROCESO" | "RESERVADO" | "ENTREGADO";
export type ReservationRequestStatus = "ACTIVO" | "EN_ESPERA" | "APROBADO" | "EXPIRADO" | "CANCELADO";
export type MediaItemType = "image" | "video";

export const DOCUMENT_TYPES: DocumentType[] = ["VISITA", "SEPARACION"];

export const EXEMPLAR_STATUSES: ExemplarStatus[] = [
  "DISPONIBLE",
  "EN_PROCESO",
  "RESERVADO",
  "ENTREGADO",
];

export const RESERVATION_REQUEST_STATUSES: ReservationRequestStatus[] = [
  "ACTIVO",
  "EN_ESPERA",
  "APROBADO",
  "EXPIRADO",
  "CANCELADO",
];

export const TIPO_LABEL: Record<DocumentType, string> = {
  VISITA: "Documento de Visita",
  SEPARACION: "Documento de Separación",
};

export const EXEMPLAR_ESTADO_LABEL: Record<ExemplarStatus, string> = {
  DISPONIBLE: "Disponible",
  EN_PROCESO: "En proceso de separación",
  RESERVADO: "Reservado",
  ENTREGADO: "Entregado",
};

export const RESERVATION_ESTADO_LABEL: Record<ReservationRequestStatus, string> = {
  ACTIVO: "Turno activo",
  EN_ESPERA: "En lista de espera",
  APROBADO: "Aprobado",
  EXPIRADO: "Expirado",
  CANCELADO: "Cancelado",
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

export interface MediaItem {
  url: string;
  tipo: MediaItemType;
  orden: number;
  key?: string;
}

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

export interface ExemplarDTO {
  id: string;
  slug: string;
  nombre: string;
  raza: string;
  sexo: string;
  color: string;
  fechaNacimiento: string;
  descripcion: string;
  precioTotal: string;
  montoSeparacion: string;
  moneda: string;
  multimedia: MediaItem[];
  estado: ExemplarStatus;
  bloqueadoHasta: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ReservationQueueItemDTO {
  id: string;
  codigo: string;
  turnoNumero: number;
  posicionCola: number;
  estado: ReservationRequestStatus;
  expiraEn: string | null;
  creadoEn: string;
}

export interface ReservationRequestDTO extends ReservationQueueItemDTO {
  exemplarId: string;
  nombreCliente: string;
  dni: string;
  telefono: string;
  email: string;
  distrito: string;
  notas: string;
  documentoId: string | null;
  ip: string | null;
  userAgent: string | null;
}

export interface ExemplarDetailDTO extends ExemplarDTO {
  cola: ReservationQueueItemDTO[];
  totalEnCola: number;
}
