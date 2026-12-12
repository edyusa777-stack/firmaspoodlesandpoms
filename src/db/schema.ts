import { index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type {
  DocumentStatus,
  DocumentType,
  ExemplarStatus,
  MediaItem,
  ReservationRequestStatus,
} from "@/lib/types";

/**
 * Plantillas editables por el administrador (una por tipo de documento).
 * El contenido usa variables dinámicas tipo {{nombre_cliente}}.
 */
export const templates = pgTable("templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  tipo: text("tipo").$type<DocumentType>().notNull().unique(),
  titulo: text("titulo").notNull(),
  contenido: text("contenido").notNull(),
  creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Documentos emitidos (Visita o Separación) con su estado de firma y evidencia.
 */
export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    token: text("token").notNull().unique(),
    tipo: text("tipo").$type<DocumentType>().notNull(),
    estado: text("estado").$type<DocumentStatus>().notNull().default("PENDIENTE"),
    // Datos del formulario / acuerdo usando claves canónicas (nombre_cliente, dni, ...)
    datos: jsonb("datos").$type<Record<string, string>>().notNull().default({}),
    // Firma manuscrita en Base64 (data URL PNG)
    firma: text("firma"),
    // Evidencia de auditoría de la firma
    ip: text("ip"),
    userAgent: text("user_agent"),
    firmadoEn: timestamp("firmado_en", { withTimezone: true }),
    enviadoEn: timestamp("enviado_en", { withTimezone: true }),
    // Snapshot de la plantilla usada en el momento de crear el documento
    plantillaTitulo: text("plantilla_titulo").notNull().default(""),
    plantillaContenido: text("plantilla_contenido").notNull().default(""),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    tokenIdx: index("documents_token_idx").on(t.token),
    estadoIdx: index("documents_estado_idx").on(t.estado),
    tipoIdx: index("documents_tipo_idx").on(t.tipo),
  })
);

/**
 * Registro de auditoría: creación, envío de correo, firma, reenvíos...
 */
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  documentoId: uuid("documento_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  accion: text("accion").notNull(),
  detalle: jsonb("detalle").$type<Record<string, unknown>>(),
  ip: text("ip"),
  userAgent: text("user_agent"),
  creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Ejemplares disponibles (Poodles, Pomeranias, etc.) con multimedia en R2.
 */
export const exemplars = pgTable(
  "exemplars",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    nombre: text("nombre").notNull(),
    raza: text("raza").notNull(),
    sexo: text("sexo").notNull(),
    color: text("color").notNull(),
    fechaNacimiento: text("fecha_nacimiento").notNull(),
    precioTotal: text("precio_total").notNull(),
    montoSeparacion: text("monto_separacion").notNull(),
    moneda: text("moneda").notNull().default("PEN"),
    descripcion: text("descripcion").notNull().default(""),
    estado: text("estado").$type<ExemplarStatus>().notNull().default("DISPONIBLE"),
    bloqueadoHasta: timestamp("bloqueado_hasta", { withTimezone: true }),
    multimedia: jsonb("multimedia").$type<MediaItem[]>().notNull().default([]),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: index("exemplars_slug_idx").on(t.slug),
    estadoIdx: index("exemplars_estado_idx").on(t.estado),
  })
);

/**
 * Cola cronológica de solicitudes de turno por ejemplar.
 */
export const reservationRequests = pgTable(
  "reservation_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    codigo: text("codigo").notNull().unique(),
    turnoNumero: integer("turno_numero").notNull(),
    exemplarId: uuid("exemplar_id")
      .notNull()
      .references(() => exemplars.id, { onDelete: "cascade" }),
    nombreCliente: text("nombre_cliente").notNull(),
    dni: text("dni"),
    telefono: text("telefono").notNull(),
    email: text("email").notNull(),
    distrito: text("distrito"),
    notas: text("notas"),
    estado: text("estado").$type<ReservationRequestStatus>().notNull().default("EN_ESPERA"),
    expiraEn: timestamp("expira_en", { withTimezone: true }),
    documentoId: uuid("documento_id").references(() => documents.id, { onDelete: "set null" }),
    ip: text("ip"),
    userAgent: text("user_agent"),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    exemplarIdx: index("reservation_requests_exemplar_idx").on(t.exemplarId),
    estadoIdx: index("reservation_requests_estado_idx").on(t.estado),
    turnoIdx: index("reservation_requests_turno_idx").on(t.exemplarId, t.turnoNumero),
  })
);

export type TemplateRow = typeof templates.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
export type AuditLogRow = typeof auditLogs.$inferSelect;
export type ExemplarRow = typeof exemplars.$inferSelect;
export type ReservationRequestRow = typeof reservationRequests.$inferSelect;
