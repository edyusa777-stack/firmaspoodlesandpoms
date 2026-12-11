import { db } from "@/db";
import { templates } from "@/db/schema";
import { DEFAULT_TEMPLATES } from "./templates";
import type { DocumentType } from "./types";

const REQUIRED_TYPES: DocumentType[] = ["VISITA", "SEPARACION"];

/** Inserta las plantillas por defecto si aún no existen (idempotente). */
export async function ensureDefaultTemplates(): Promise<void> {
  const existingRows = await db.select({ tipo: templates.tipo }).from(templates);
  const existingTypes = new Set(existingRows.map((row) => row.tipo));

  const missingRows = REQUIRED_TYPES.filter((tipo) => !existingTypes.has(tipo)).map((tipo) => ({
    tipo,
    titulo: DEFAULT_TEMPLATES[tipo].titulo,
    contenido: DEFAULT_TEMPLATES[tipo].contenido,
  }));

  if (missingRows.length > 0) {
    await db.insert(templates).values(missingRows);
  }
}
