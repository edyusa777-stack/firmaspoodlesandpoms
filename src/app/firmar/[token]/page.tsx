import { eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { documents, exemplars } from "@/db/schema";
import DocumentView from "@/components/DocumentView";
import Logo from "@/components/Logo";
import SignFlowClient from "@/components/SignFlowClient";
import { documentToDTO, exemplarToDTO } from "@/lib/serialize";
import type { ExemplarDTO } from "@/lib/types";
import { TIPO_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

async function findExemplarForDoc(datos: Record<string, string>): Promise<ExemplarDTO | null> {
  const slugCandidate = (datos.slug || datos.ejemplar_slug || "").trim();
  if (slugCandidate) {
    const bySlug = await db.query.exemplars.findFirst({
      where: eq(exemplars.slug, slugCandidate),
    });
    if (bySlug) return exemplarToDTO(bySlug);
  }

  const nameCandidate = (datos.cachorro || datos.nombre_ejemplar || "").trim().toLowerCase();
  if (!nameCandidate) return null;

  const allRows = await db.select().from(exemplars).limit(200);
  const matched = allRows.find((row) => {
    const rowName = row.nombre.trim().toLowerCase();
    return (
      rowName === nameCandidate ||
      nameCandidate.startsWith(`${rowName} `) ||
      nameCandidate.startsWith(`${rowName}—`) ||
      nameCandidate.startsWith(`${rowName}-`) ||
      nameCandidate.includes(rowName)
    );
  });

  return matched ? exemplarToDTO(matched) : null;
}

export default async function FirmarPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const row = await db.query.documents.findFirst({ where: eq(documents.token, token) });

  if (!row) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream-50 px-6 py-12">
        <div className="w-full max-w-md rounded-3xl border border-cream-300 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream-100 text-3xl">🔍</div>
          <h1 className="mt-5 font-display text-2xl font-semibold text-charcoal-900">
            Enlace no válido
          </h1>
          <p className="mt-3 text-sm text-charcoal-700/80">
            Este enlace de firma no existe o ya no está vigente. Si crees que es un error, contacta a
            Poodles &amp; Poms.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-charcoal-900 px-6 py-3 text-sm font-bold text-gold-300"
          >
            Ir al inicio
          </Link>
        </div>
      </main>
    );
  }

  const doc = documentToDTO(row);
  const exemplar = await findExemplarForDoc(doc.datos);

  if (doc.estado === "FIRMADO") {
    const fecha = doc.firmadoEn
      ? new Date(doc.firmadoEn).toLocaleString("es-ES", { dateStyle: "full", timeStyle: "medium" })
      : "";
    return (
      <main className="min-h-screen bg-cream-50 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <header className="mb-6 text-center">
            <div className="flex justify-center">
              <Logo size="lg" />
            </div>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-gold-600 sm:text-xs">
              Criados con amor
            </p>
          </header>

          <div className="mb-6 rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-2xl">
              ✅
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold text-charcoal-900">
              Este documento ya fue firmado correctamente
            </h1>
            <p className="mt-2 text-sm text-charcoal-700/80">
              {TIPO_LABEL[doc.tipo]} firmado por{" "}
              <strong>{doc.datos.nombre_cliente || doc.datos.correo || "el cliente"}</strong> el{" "}
              <strong>{fecha}</strong>.
            </p>
            {doc.datos.cachorro && (
              <p className="mt-1 text-sm text-charcoal-700/80">
                Ejemplar asociado: <strong>{doc.datos.cachorro}</strong>
              </p>
            )}
          </div>

          <DocumentView
            titulo={doc.plantillaTitulo}
            contenido={doc.plantillaContenido}
            datos={doc.datos}
            tipo={doc.tipo}
            firma={doc.firma}
            firmaLabel={`Firma electrónica — ${doc.datos.nombre_cliente || "Cliente"}`}
            exemplar={exemplar}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cream-50 px-4 py-8 sm:px-6 sm:py-12">
      <SignFlowClient doc={doc} exemplar={exemplar} />
      <footer className="mx-auto mt-10 max-w-3xl text-center text-[11px] text-charcoal-700/50">
        Documento emitido por Poodles &amp; Poms · Firma electrónica con evidencia de auditoría
      </footer>
    </main>
  );
}
