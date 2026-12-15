import {
  resolveBreedProfile,
  resolveExemplarPhotoUrl,
} from "@/lib/breedSheet";
import type { MediaItem } from "@/lib/types";
import Logo from "./Logo";

export interface ExemplarAnnexInfo {
  nombre?: string;
  raza?: string;
  sexo?: string;
  color?: string;
  fechaNacimiento?: string;
  multimedia?: MediaItem[] | null;
}

interface BreedAnnexSheetProps {
  datos: Record<string, string>;
  exemplar?: ExemplarAnnexInfo | null;
}

export default function BreedAnnexSheet({ datos, exemplar }: BreedAnnexSheetProps) {
  const breedRaw =
    exemplar?.raza ||
    datos.raza ||
    datos.raza_ejemplar ||
    datos.cachorro ||
    "";

  const profile = resolveBreedProfile(breedRaw);
  const photoUrl = resolveExemplarPhotoUrl(exemplar?.multimedia, datos);

  const dogName = exemplar?.nombre || datos.nombre_ejemplar || datos.cachorro || "Tu futuro compañero";
  const sex = exemplar?.sexo || datos.sexo || "";
  const color = exemplar?.color || datos.color || "";
  const birthDate = exemplar?.fechaNacimiento || datos.fecha_nacimiento || "";

  return (
    <section
      aria-label="Ficha técnica y guía del cachorro"
      className="breed-annex-sheet mt-8 rounded-2xl border border-cream-300 bg-[#fdfbf7] p-6 shadow-[0_18px_50px_rgba(29,26,23,0.08)] sm:p-10"
    >
      <div className="border-b-2 border-gold-400/70 pb-4 text-center">
        <div className="flex justify-center">
          <Logo size="md" />
        </div>
        <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.32em] text-gold-600 sm:text-xs">
          Criados con amor · Anexo informativo del ejemplar
        </p>
        <h2 className="mt-3 font-display text-2xl font-semibold text-charcoal-900 sm:text-[28px]">
          Ficha Técnica &amp; Guía del Cachorro
        </h2>
        <p className="mt-1 font-display text-base italic text-gold-700">
          {profile.displayName} — {profile.subtitle}
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1.35fr_0.65fr] md:items-start">
        <div className="rounded-xl border border-cream-300 bg-white p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gold-700">
            Datos del ejemplar y perfil de raza
          </h3>
          <dl className="mt-3 grid gap-2.5 text-sm text-charcoal-800 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                Ejemplar
              </dt>
              <dd className="font-semibold text-charcoal-900">{dogName}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                Raza registrada
              </dt>
              <dd className="font-semibold text-charcoal-900">
                {breedRaw || profile.displayName}
              </dd>
            </div>
            {color && (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                  Color / Capa
                </dt>
                <dd>{color}</dd>
              </div>
            )}
            {sex && (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                  Sexo
                </dt>
                <dd>{sex}</dd>
              </div>
            )}
            {birthDate && (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                  Fecha de nacimiento
                </dt>
                <dd>{birthDate}</dd>
              </div>
            )}
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                Talla / Estatura de referencia
              </dt>
              <dd>{profile.heightRange}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                Peso adulto de referencia
              </dt>
              <dd>{profile.adultWeightRange}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-700/60">
                Expectativa de vida
              </dt>
              <dd>{profile.lifeExpectancy}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-lg border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-xs leading-relaxed text-charcoal-800">
            <strong className="text-charcoal-900">Tipo de pelaje:</strong> {profile.coatType}
            <br />
            <strong className="text-charcoal-900">Temperamento:</strong> {profile.temperamentSummary}
          </p>
        </div>

        <div className="flex flex-col items-center rounded-xl border border-gold-300/80 bg-white p-4 text-center">
          <span className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gold-700">
            Foto real del ejemplar
          </span>
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt={`Foto de ${dogName}`}
              className="h-44 w-44 rounded-xl border-2 border-gold-400/60 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-44 w-44 flex-col items-center justify-center rounded-xl border border-dashed border-cream-300 bg-cream-50 px-3 text-xs text-charcoal-700/70">
              <span>🐾</span>
              <span className="mt-1 font-medium">{dogName}</span>
              <span className="mt-0.5 text-[11px]">Foto pendiente en galería</span>
            </div>
          )}
          <p className="mt-2.5 font-display text-sm font-semibold text-charcoal-900">
            {dogName}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-cream-300 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gold-700">
          ¿Para qué son ideales?
        </h3>
        <ul className="mt-3 grid gap-2 text-sm text-charcoal-800 sm:grid-cols-3">
          {profile.bestFor.map((item) => (
            <li
              key={item}
              className="rounded-lg border border-cream-200 bg-cream-50/70 p-3 text-xs leading-relaxed text-charcoal-800"
            >
              ✦ {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-cream-300 bg-white p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gold-700">
            Atributos y perfil estadístico
          </h3>
          <div className="mt-4 space-y-3.5">
            {profile.metrics.map((m) => (
              <div key={m.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-charcoal-900">{m.label}</span>
                  <span className="font-mono font-bold text-gold-700">{m.value}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-cream-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-600"
                    style={{ width: `${Math.min(100, Math.max(10, m.value))}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-charcoal-700/75">{m.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-cream-300 bg-white p-5">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-700">
              Comparativa gráfica de tamaño
            </h3>
            <p className="mt-1 text-xs text-charcoal-700/75">
              Escala visual de referencia según categoría / etapa:
            </p>

            <div className="mt-6 flex h-44 items-end justify-around gap-3 border-b border-cream-300 px-2 pb-2">
              {profile.sizeComparison.map((tier) => (
                <div
                  key={tier.name}
                  className="flex flex-1 flex-col items-center justify-end"
                >
                  {tier.isCurrent && (
                    <span className="mb-1 rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] font-bold text-gold-800">
                      Referencia
                    </span>
                  )}
                  <div
                    className={`w-12 rounded-t-lg transition-all ${
                      tier.isCurrent
                        ? "border border-gold-600 bg-gold-500/80"
                        : "border border-cream-300 bg-cream-200"
                    }`}
                    style={{ height: `${Math.max(24, tier.heightPct)}px` }}
                  />
                  <span className="mt-2 text-center text-[11px] font-bold text-charcoal-900">
                    {tier.name}
                  </span>
                  <span className="text-center text-[10px] text-charcoal-700/70">
                    {tier.range}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-[11px] italic text-charcoal-700/70">
            * Medidas referenciales de orientación; el desarrollo individual varía según genética,
            nutrición y etapa.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-cream-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-900">
            🥣 Alimentación
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-charcoal-700">
            {profile.careGuide.feeding}
          </p>
        </div>
        <div className="rounded-xl border border-cream-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-900">
            🤝 Socialización
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-charcoal-700">
            {profile.careGuide.socialization}
          </p>
        </div>
        <div className="rounded-xl border border-cream-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-900">
            ✨ Cuidados del manto
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-charcoal-700">
            {profile.careGuide.grooming}
          </p>
        </div>
      </div>

      <footer className="mt-6 border-t border-cream-300 pt-3 text-center text-[11px] text-charcoal-700/65">
        Anexo informativo de raza · Poodles &amp; Poms · Criados con amor
      </footer>
    </section>
  );
}
