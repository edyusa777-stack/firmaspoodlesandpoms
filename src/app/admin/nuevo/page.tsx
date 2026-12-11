import { db } from "@/db";
import { templates } from "@/db/schema";
import NewDocumentClient from "@/components/NewDocumentClient";
import { ensureDefaultTemplates } from "@/lib/seed";
import { templateToDTO } from "@/lib/serialize";

export const dynamic = "force-dynamic";

export default async function NuevoDocumentoPage() {
  await ensureDefaultTemplates();
  const rows = await db.select().from(templates);
  return (
    <div>
      <h1 className="mb-1 font-display text-3xl font-semibold text-charcoal-900">Nuevo documento</h1>
      <p className="mb-8 text-sm text-charcoal-700/70">
        Elige el tipo, completa los datos y envíalo por correo al cliente con su enlace único de firma.
      </p>
      <NewDocumentClient templates={rows.map(templateToDTO)} />
    </div>
  );
}
