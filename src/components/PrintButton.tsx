"use client";

export default function PrintButton({ label = "🖨️ Imprimir / Descargar PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print rounded-full bg-charcoal-900 px-5 py-2.5 text-sm font-semibold text-gold-300 shadow transition hover:bg-charcoal-800"
    >
      {label}
    </button>
  );
}
