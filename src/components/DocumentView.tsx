"use client";

import { renderTemplate } from "@/lib/templates";
import type { DocumentType } from "@/lib/types";
import BreedAnnexSheet, { type ExemplarAnnexInfo } from "./BreedAnnexSheet";
import Logo from "./Logo";

interface DocumentViewProps {
  titulo: string;
  contenido: string;
  datos: Record<string, string>;
  tipo?: DocumentType;
  firma?: string | null;
  firmaLabel?: string;
  exemplar?: ExemplarAnnexInfo | null;
  mostrarAnexoRaza?: boolean;
}

function SelloEmisor() {
  return (
    <div className="relative flex flex-col items-start">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-700/70">
        Por Poodles &amp; Poms
      </p>

      <div className="relative flex h-28 w-full max-w-[270px] items-center justify-center rounded-md border border-cream-300 bg-cream-50/40 px-3">
        <svg
          viewBox="0 0 120 120"
          className="pointer-events-none absolute right-3 top-1/2 h-24 w-24 -translate-y-1/2 -rotate-12 text-gold-600/35"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="2.5" />
          <circle
            cx="60"
            cy="60"
            r="47"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 2"
          />
          <text
            x="60"
            y="34"
            textAnchor="middle"
            fill="currentColor"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.6"
          >
            POODLES &amp; POMS
          </text>
          <line x1="24" y1="43" x2="96" y2="43" stroke="currentColor" strokeWidth="0.9" />
          <text
            x="60"
            y="62"
            textAnchor="middle"
            fill="currentColor"
            fontSize="7.5"
            fontWeight="700"
            letterSpacing="1.2"
          >
            AUTORIZADO
          </text>
          <line x1="24" y1="73" x2="96" y2="73" stroke="currentColor" strokeWidth="0.9" />
          <text
            x="60"
            y="88"
            textAnchor="middle"
            fill="currentColor"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.3"
          >
            CRIADOS CON AMOR
          </text>
        </svg>

        <svg
          viewBox="0 0 260 110"
          className="relative z-10 h-24 w-auto text-charcoal-900"
          fill="none"
          aria-label="Firma de Edy Milton Miyashiro Makino"
        >
          <path
            d="M42 36 C24 34, 18 46, 36 48 C56 50, 96 42, 128 36 C94 42, 34 52, 24 62 C18 68, 36 66, 52 54 C46 66, 34 86, 26 98 C34 80, 52 54, 62 46 C58 56, 62 60, 68 50 C66 58, 72 60, 78 50 C76 58, 82 60, 88 50 C86 58, 92 60, 98 52 C108 38, 124 20, 130 16 C120 34, 102 68, 92 84 C102 66, 118 48, 126 48 C124 56, 130 58, 136 48 C134 56, 140 58, 146 48 C144 56, 150 58, 156 48 C154 56, 160 58, 166 50 C172 44, 178 46, 176 54 C174 60, 182 60, 192 48 C202 36, 214 20, 218 16 C210 34, 196 68, 192 82 C190 90, 176 92, 148 90 C104 86, 54 84, 34 80 C62 74, 136 68, 188 74 C202 76, 206 84, 194 88"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="mt-2 text-[11px] leading-snug text-charcoal-800">
        <p className="font-bold uppercase tracking-wide text-charcoal-900">
          Edy Milton Miyashiro Makino
        </p>
        <p className="font-mono text-charcoal-700/80">DNI N.º 40219506</p>
      </div>
    </div>
  );
}

export default function DocumentView({
  titulo,
  contenido,
  datos,
  tipo,
  firma,
  firmaLabel = "Firma del cliente",
  exemplar,
  mostrarAnexoRaza,
}: DocumentViewProps) {
  const texto = renderTemplate(contenido, datos);
  const esSeparacion = tipo === "SEPARACION" || /separaci[oó]n|reserva/i.test(titulo);
  const incluirAnexo = mostrarAnexoRaza ?? esSeparacion;

  return (
    <div className="print-area">
      <style>{`
        @media print {
          .breed-annex-sheet {
            break-before: page;
            page-break-before: always;
            box-shadow: none !important;
          }
        }
      `}</style>

      <article className="rounded-2xl border border-cream-300 bg-white p-6 shadow-[0_18px_50px_rgba(29,26,23,0.08)] sm:p-10">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-cream-200 pb-3 print:hidden">
          <span className="text-xs font-medium text-charcoal-700/70">
            {incluirAnexo
              ? "Incluye hoja técnica y guía de raza como anexo"
              : "Documento oficial"}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full border border-gold-400/70 bg-cream-50 px-3.5 py-1.5 text-xs font-semibold text-charcoal-900 transition hover:bg-gold-100"
          >
            📄 Guardar / Imprimir PDF
          </button>
        </div>

        <header className="border-b-2 border-gold-400/70 pb-5 text-center">
          <div className="flex justify-center">
            <Logo size="lg" />
          </div>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-gold-600 sm:text-xs">
            Criados con amor
          </p>
        </header>

        <h1 className="mt-6 text-center font-display text-xl font-semibold text-charcoal-900 sm:text-2xl">
          {titulo}
        </h1>

        <div className="mt-6 whitespace-pre-line text-justify text-sm leading-relaxed text-charcoal-800 sm:text-[15px]">
          {texto}
        </div>

        {(esSeparacion || firma) && (
          <footer
            className={`mt-10 grid gap-6 border-t border-dashed border-cream-300 pt-6 ${
              esSeparacion && firma ? "sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {esSeparacion && <SelloEmisor />}

            {firma && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-700/70">
                  {firmaLabel}
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={firma}
                  alt="Firma manuscrita del cliente"
                  className="h-28 w-auto max-w-full rounded-md border border-cream-300 bg-white object-contain"
                />
              </div>
            )}
          </footer>
        )}
      </article>

      {incluirAnexo && <BreedAnnexSheet datos={datos} exemplar={exemplar} />}
    </div>
  );
}
