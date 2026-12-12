import Link from "next/link";
import { asc, desc, ne } from "drizzle-orm";
import Logo from "@/components/Logo";
import { db } from "@/db";
import { exemplars } from "@/db/schema";
import { exemplarToDTO } from "@/lib/serialize";

export const dynamic = "force-dynamic";

const ESTADO_BADGE: Record<string, { label: string; classes: string }> = {
  DISPONIBLE: {
    label: "Disponible",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  EN_PROCESO: {
    label: "Con turno activo · Cola abierta",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
  RESERVADO: {
    label: "Reservado",
    classes: "bg-charcoal-900 text-gold-300 border-charcoal-800",
  },
};

export default async function EjemplaresCatalogPage() {
  const rows = await db
    .select()
    .from(exemplars)
    .where(ne(exemplars.estado, "ENTREGADO"))
    .orderBy(desc(exemplars.creadoEn), asc(exemplars.nombre))
    .limit(100);

  const items = rows.map(exemplarToDTO);

  return (
    <main className="min-h-screen bg-cream-50">
      <header className="border-b border-cream-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/">
            <Logo size="md" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-charcoal-700 hover:text-gold-600"
            >
              Inicio
            </Link>
            <Link
              href="/admin"
              className="rounded-full bg-charcoal-900 px-4 py-2 text-xs font-bold text-gold-300 transition hover:bg-charcoal-800"
            >
              Panel Admin
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-600">
            Criadero &amp; Boutique Exclusiva
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal-900 sm:text-5xl">
            Ejemplares <span className="italic text-gold-500">disponibles</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-charcoal-700 sm:text-base">
            Conoce nuestros cachorros seleccionados. Puedes revisar su galería completa de fotos y
            videos y solicitar tu turno en orden cronológico para iniciar la separación formal.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-cream-300 bg-white p-10 text-center shadow-sm">
            <p className="font-display text-2xl font-semibold text-charcoal-900">
              Aún no hay ejemplares publicados
            </p>
            <p className="mt-2 text-sm text-charcoal-700">
              Pronto publicaremos nuestra próxima camada. También puedes consultar directamente con
              nuestro equipo.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((ej) => {
              const portada =
                ej.multimedia.find((m) => m.tipo === "image") ?? ej.multimedia[0] ?? null;
              const badge = ESTADO_BADGE[ej.estado] ?? {
                label: ej.estado,
                classes: "bg-cream-100 text-charcoal-800 border-cream-300",
              };

              return (
                <article
                  key={ej.id}
                  className="group flex flex-col overflow-hidden rounded-[2rem] border border-cream-300 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-100">
                    {portada ? (
                      portada.tipo === "video" ? (
                        <video
                          src={portada.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={portada.url}
                          alt={`${ej.nombre} - ${ej.raza}`}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs font-medium text-charcoal-700/50">
                        Sin multimedia
                      </div>
                    )}

                    <span
                      className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-[11px] font-bold shadow-sm ${badge.classes}`}
                    >
                      {badge.label}
                    </span>

                    {ej.multimedia.length > 1 && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-charcoal-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                        +{ej.multimedia.length} archivos
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gold-600">
                          {ej.raza}
                        </p>
                        <h2 className="mt-0.5 font-display text-2xl font-semibold text-charcoal-900">
                          {ej.nombre}
                        </h2>
                      </div>
                      <span className="rounded-xl bg-cream-100 px-2.5 py-1 text-xs font-semibold text-charcoal-800">
                        {ej.sexo}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-charcoal-700">
                      <span className="rounded-lg border border-cream-200 bg-cream-50 px-2.5 py-1">
                        Color: <strong>{ej.color}</strong>
                      </span>
                      <span className="rounded-lg border border-cream-200 bg-cream-50 px-2.5 py-1">
                        Nac.: <strong>{ej.fechaNacimiento}</strong>
                      </span>
                    </div>

                    {ej.descripcion && (
                      <p className="mt-3 line-clamp-2 text-sm text-charcoal-700/90">
                        {ej.descripcion}
                      </p>
                    )}

                    <div className="mt-auto pt-5">
                      <div className="flex items-baseline justify-between border-t border-cream-200 pt-4">
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-charcoal-700/70">
                            Valor total
                          </p>
                          <p className="text-lg font-bold text-charcoal-900">
                            {ej.moneda} {ej.precioTotal}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-wider text-gold-600">
                            Separación
                          </p>
                          <p className="text-sm font-bold text-charcoal-900">
                            {ej.moneda} {ej.montoSeparacion}
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`/ejemplares/${ej.slug}`}
                        className="mt-4 block w-full rounded-full bg-charcoal-900 px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-gold-300 transition hover:bg-charcoal-800"
                      >
                        Ver galería y pedir turno
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="border-t border-cream-200 py-6 text-center text-xs text-charcoal-700/60">
        © {new Date().getFullYear()} Poodles &amp; Poms — Criadero &amp; Boutique Exclusiva de Caninos
      </footer>
    </main>
  );
}
