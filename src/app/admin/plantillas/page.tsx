import { db } from "@/db";
import { templates } from "@/db/schema";
import TemplatesClient from "@/components/TemplatesClient";
import { ensureDefaultTemplates } from "@/lib/seed";
import { templateToDTO } from "@/lib/serialize";

export const dynamic = "force-dynamic";

export default async function PlantillasPage() {
  await ensureDefaultTemplates();
  const rows = await db.select().from(templates);
  return (
    <div>
      <h1 className="mb-1 font-display text-3xl font-semibold text-charcoal-900">Plantillas</h1>
      <p className="mb-8 text-sm text-charcoal-700/70">
        Edita el texto legal de cada documento. Usa variables entre llaves como{" "}
        <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">{`{{nombre_cliente}}`}</code>,{" "}
        <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">{`{{cachorro}}`}</code>,{" "}
        <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">{`{{monto_separacion}}`}</code>.
      </p>
      <TemplatesClient templates={rows.map(templateToDTO)} />
    </div>
  );
}
