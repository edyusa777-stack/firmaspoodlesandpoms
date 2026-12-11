import type { DocumentType } from "./types";

/** Variables disponibles para usar en las plantillas entre llaves {{...}} */
export const VARIABLES_DISPONIBLES = [
  "nombre_cliente",
  "dni",
  "telefono",
  "correo",
  "redes_sociales",
  "fecha_visita",
  "cachorro",
  "raza",
  "monto_separacion",
  "saldo_pendiente",
  "fecha_limite",
  "observaciones",
  "fecha",
  "hora",
] as const;

export const DEFAULT_TEMPLATES: Record<DocumentType, { titulo: string; contenido: string }> = {
  VISITA: {
    titulo: "Acta de Visita — Poodles & Poms",
    contenido: `ACTA DE VISITA
Poodles & Poms — Criadero & Boutique Exclusiva de Caninos

En la fecha {{fecha}}, yo, {{nombre_cliente}}, identificado(a) con documento de identidad N.º {{dni}}, con teléfono / WhatsApp {{telefono}}, correo electrónico {{correo}} y redes sociales {{redes_sociales}}, he sido recibido(a) en las instalaciones de Poodles & Poms.

Declaro que he sido informado(a) sobre las normas de higiene, manejo y bienestar animal exigidas durante la visita, y me comprometo a cumplirlas en su totalidad, incluyendo el uso de calzado sanitario, desinfección de manos y acompañamiento permanente del personal del criadero.

DATOS DE LA VISITA
• Fecha y hora de visita: {{fecha_visita}}
• Ejemplar / cachorro de interés: {{cachorro}}

He podido conocer las instalaciones, los ejemplares disponibles y las condiciones generales de venta. Entiendo que cualquier reserva o separación de un ejemplar quedará sujeta a un documento de separación por separado.

El presente documento se firma electrónicamente, consignando la fecha, hora y evidencia de auditoría de la firma.`,
  },
  SEPARACION: {
    titulo: "Contrato de Separación de Ejemplar — Poodles & Poms",
    contenido: `CONTRATO DE SEPARACIÓN DE EJEMPLAR
Poodles & Poms — Criadero & Boutique Exclusiva de Caninos

En la fecha {{fecha}}, de una parte Poodles & Poms (el "Criadero") y de otra parte {{nombre_cliente}}, identificado(a) con documento de identidad N.º {{dni}}, correo electrónico {{correo}} y teléfono {{telefono}} (el "Comprador").

PRIMERA — OBJETO. El Criadero acuerda la separación a favor del Comprador del ejemplar identificado como {{cachorro}}, de raza / variedad {{raza}}.

SEGUNDA — PRECIO. El monto total de la separación es de {{monto_separacion}}. El saldo pendiente asciende a {{saldo_pendiente}}, el cual deberá ser cancelado en su totalidad antes de la fecha límite de {{fecha_limite}}.

TERCERA — ENTREGA. Transcurrido el pago total, el Criadero entregará el ejemplar con su documentación sanitaria y genealógica vigente. Hasta tanto, el ejemplar permanecerá bajo custodia del Criadero.

CUARTA — OBSERVACIONES. {{observaciones}}

Ambas partes aceptan los términos anteriores y firman electrónicamente este documento, consignando fecha, hora y evidencia de auditoría de la firma.`,
  },
};

/**
 * Reemplaza las variables {{clave}} del texto con los datos del documento.
 * Las variables {{fecha}} y {{hora}} se calculan al momento de renderizar.
 */
export function renderTemplate(contenido: string, datos: Record<string, string>): string {
  const now = new Date();
  const vars: Record<string, string> = {
    ...datos,
    fecha: now.toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" }),
    hora: now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
  };
  return contenido.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_m, key: string) => vars[key] ?? "");
}

/** Extrae las variables {{...}} presentes en un texto de plantilla. */
export function extractVariables(contenido: string): string[] {
  const found = new Set<string>();
  for (const match of contenido.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)) {
    found.add(match[1]);
  }
  return [...found];
}
