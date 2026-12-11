import { renderTemplate } from "@/lib/templates";
import Logo from "./Logo";

interface DocumentViewProps {
  titulo: string;
  contenido: string;
  datos: Record<string, string>;
  firma?: string | null;
  firmaLabel?: string;
}

/**
 * Render formal del documento con membrete de Poodles & Poms,
 * variables reemplazadas y (si existe) la firma digitalizada al pie.
 * Componente puro: usable en servidor y cliente.
 */
export default function DocumentView({
  titulo,
  contenido,
  datos,
  firma,
  firmaLabel = "Firma del cliente",
}: DocumentViewProps) {
  const texto = renderTemplate(contenido, datos);
  return (
    <article className="print-area rounded-2xl border border-cream-300 bg-white p-6 shadow-[0_18px_50px_rgba(29,26,23,0.08)] sm:p-10">
      <header className="border-b-2 border-gold-400/70 pb-5 text-center">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-gold-600 sm:text-xs">
          Criadero &amp; Boutique Exclusiva de Caninos
        </p>
      </header>

      <h1 className="mt-6 text-center font-display text-xl font-semibold text-charcoal-900 sm:text-2xl">
        {titulo}
      </h1>

      <div className="mt-6 whitespace-pre-line text-justify text-sm leading-relaxed text-charcoal-800 sm:text-[15px]">
        {texto}
      </div>

      {firma && (
        <footer className="mt-10 border-t border-dashed border-cream-300 pt-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-700/70">
            {firmaLabel}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={firma}
            alt="Firma manuscrita del cliente"
            className="h-28 w-auto max-w-full rounded-md border border-cream-300 bg-white object-contain"
          />
        </footer>
      )}
    </article>
  );
}
