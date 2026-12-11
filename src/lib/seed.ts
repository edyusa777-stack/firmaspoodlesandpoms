import { eq } from "drizzle-orm";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { DEFAULT_TEMPLATES } from "./templates";
import type { DocumentType } from "./types";

/** Inserta las plantillas por defecto si aún no existen (idempotente). */
export async function ensureDefaultTemplates(): Promise<void> {
  for (const tipo of ["VISITA", "SEPARACION"] as DocumentType[]) {
    const existing = await db.query.templates.findFirst({ where: eq(templates.tipo, tipo) });
    if (!existing) {
      await db.insert(templates).values({
        tipo,
        titulo: DEFAULT_TEMPLATES[tipo].titulo,
        contenido: DEFAULT_TEMPLATES[tipo].contenido,
      });
    }
  }
}
