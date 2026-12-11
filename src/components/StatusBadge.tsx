import type { DocumentStatus, DocumentType } from "@/lib/types";

export function EstadoBadge({ estado }: { estado: DocumentStatus }) {
  const firmado = estado === "FIRMADO";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
        firmado
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-gold-300 bg-gold-300/20 text-gold-600"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${firmado ? "bg-emerald-500" : "bg-gold-500"}`} />
      {firmado ? "Firmado" : "Pendiente"}
    </span>
  );
}

export function TipoBadge({ tipo }: { tipo: DocumentType }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
        tipo === "VISITA"
          ? "border-cream-300 bg-cream-100 text-charcoal-800"
          : "border-charcoal-800/20 bg-charcoal-900 text-gold-300"
      }`}
    >
      {tipo === "VISITA" ? "Visita" : "Separación"}
    </span>
  );
}
