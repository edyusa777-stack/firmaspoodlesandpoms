import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, documents } from "@/db/schema";
import DocumentView from "@/components/DocumentView";
import PrintButton from "@/components/PrintButton";
import { EstadoBadge, TipoBadge } from "@/components/StatusBadge";
import { isAdminLoggedIn } from "@/lib/auth";
import { auditLogToDTO, documentToDTO } from "@/lib/serialize";
import { TIPO_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

const ACCION_LABEL: Record<string, string> = {
  CREADO: "Documento creado",
  EMAIL_ENVIADO: "Correo enviado al cliente",
  EMAIL_REENVIADO: "Correo reenviado al cliente",
  EMAIL_ERROR: "Error al enviar correo",
  FIRMADO: "✍️ Firmado electrónicamente",
  NOTIFY_ERROR: "Error en notificación",
};

export default async function DocumentoAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAdminLoggedIn())) redirect("/login");

  const { id } = await params;
  const row = await db.query.documents.findFirst({ where: eq(documents.id, id) });
  if (!row) notFound();

  const logs = await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.documentoId, row.id))
    .orderBy(desc(auditLogs.creadoEn));

  const doc = documentToDTO(row);
  const fmt = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "medium" }) : "—";

  return (
    <div className="print-page">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin" className="text-sm font-semibold text-gold-600 hover:underline">
            ← Volver al dashboard
          </Link>
          <TipoBadge tipo={doc.tipo} />
          <EstadoBadge estado={doc.estado} />
        </div>
        <PrintButton />
      </div>

      <div className="mx-auto max-w-3xl">
        <DocumentView
          titulo={doc.plantillaTitulo}
          contenido={doc.plantillaContenido}
          datos={doc.datos}
          firma={doc.firma}
          firmaLabel={
            doc.estado === "FIRMADO"
              ? `Firma electrónica — ${doc.datos.nombre_cliente || doc.datos.correo || "Cliente"}`
              : "Firma del cliente"
          }
        />

        {/* Sello de auditoría */}
        <section className="print-area mt-6 rounded-2xl border border-dashed border-gold-400 bg-gold-300/10 p-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-gold-600">
            🛡️ Sello de auditoría
          </h2>
          <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Tipo de documento</dt>
              <dd className="font-semibold text-charcoal-900">{TIPO_LABEL[doc.tipo]}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Estado</dt>
              <dd><EstadoBadge estado={doc.estado} /></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Token único</dt>
              <dd className="break-all font-mono text-xs text-charcoal-800">{doc.token}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Firmado el</dt>
              <dd className="font-semibold text-charcoal-900">{fmt(doc.firmadoEn)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Dirección IP</dt>
              <dd className="font-mono text-xs text-charcoal-800">{doc.ip || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Navegador / dispositivo</dt>
              <dd className="break-all font-mono text-xs text-charcoal-800">{doc.userAgent || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Creado el</dt>
              <dd className="text-charcoal-900">{fmt(doc.creadoEn)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-charcoal-700/60">Último envío</dt>
              <dd className="text-charcoal-900">{fmt(doc.enviadoEn)}</dd>
            </div>
          </dl>
          <p className="mt-4 border-t border-gold-400/40 pt-3 text-[11px] leading-relaxed text-charcoal-700/70">
            Enlace público de firma:{" "}
            <code className="break-all rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">
              /firmar/{doc.token}
            </code>
          </p>
        </section>

        {/* Historial de auditoría */}
        <section className="no-print mt-6 rounded-2xl border border-cream-300 bg-white p-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-charcoal-700/70">
            Historial de auditoría
          </h2>
          <ul className="mt-4 space-y-2">
            {logs.map((l) => {
              const dto = auditLogToDTO(l);
              return (
                <li key={l.id} className="flex items-start justify-between gap-4 rounded-lg bg-cream-100 px-3 py-2.5 text-sm">
                  <span className="font-semibold text-charcoal-900">
                    {ACCION_LABEL[l.accion] ?? l.accion}
                  </span>
                  <span className="whitespace-nowrap text-xs text-charcoal-700/60">
                    {fmt(dto.creadoEn)}
                    {dto.ip ? ` · ${dto.ip}` : ""}
                  </span>
                </li>
              );
            })}
            {logs.length === 0 && (
              <li className="text-sm text-charcoal-700/60">Sin eventos registrados.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
