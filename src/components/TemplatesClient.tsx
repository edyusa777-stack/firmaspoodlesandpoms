"use client";

import { useMemo, useState } from "react";
import { extractVariables, VARIABLES_DISPONIBLES } from "@/lib/templates";
import type { DocumentType, TemplateDTO } from "@/lib/types";
import { TIPO_LABEL } from "@/lib/types";

export default function TemplatesClient({ templates: initial }: { templates: TemplateDTO[] }) {
  const [items, setItems] = useState<TemplateDTO[]>(initial);
  const [activo, setActivo] = useState<DocumentType>("VISITA");
  const actual = useMemo(() => items.find((t) => t.tipo === activo) ?? items[0], [items, activo]);

  const [titulo, setTitulo] = useState(actual.titulo);
  const [contenido, setContenido] = useState(actual.contenido);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cambiar = (t: DocumentType) => {
    setActivo(t);
    const found = items.find((x) => x.tipo === t) ?? items[0];
    setTitulo(found.titulo);
    setContenido(found.contenido);
    setMensaje(null);
    setError(null);
  };

  const guardar = async () => {
    setGuardando(true);
    setMensaje(null);
    setError(null);
    try {
      const res = await fetch("/api/plantillas", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo: activo, titulo, contenido }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "No se pudo guardar");
        return;
      }
      setItems((prev) => prev.map((p) => (p.tipo === activo ? json.template : p)));
      setMensaje("Plantilla guardada correctamente ✅");
    } catch {
      setError("Error de red al guardar");
    } finally {
      setGuardando(false);
      setTimeout(() => setMensaje(null), 4000);
    }
  };

  const varsUsadas = useMemo(() => extractVariables(contenido), [contenido]);

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-2">
        {(["VISITA", "SEPARACION"] as DocumentType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => cambiar(t)}
            className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${
              activo === t
                ? "border-charcoal-900 bg-charcoal-900 text-gold-300 shadow"
                : "border-cream-300 bg-white text-charcoal-800 hover:border-gold-400"
            }`}
          >
            {TIPO_LABEL[t]}
          </button>
        ))}
        <div className="rounded-xl border border-cream-300 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-charcoal-700/70">
            Variables disponibles
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {VARIABLES_DISPONIBLES.map((v) => (
              <code
                key={v}
                className={`rounded-md px-2 py-1 text-[11px] ${
                  varsUsadas.includes(v)
                    ? "bg-gold-300/30 font-bold text-gold-600"
                    : "bg-cream-100 text-charcoal-700/70"
                }`}
                title={`{{${v}}}`}
              >
                {`{{${v}}}`}
              </code>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-charcoal-700/60">
            Las variables en <span className="font-bold text-gold-600">dorado</span> ya están
            siendo usadas en esta plantilla. Escríbelas entre llaves dobles:{" "}
            <code className="rounded bg-cream-100 px-1">{`{{nombre_cliente}}`}</code>
          </p>
        </div>
      </aside>

      <section className="rounded-2xl border border-cream-300 bg-white p-6 shadow-sm sm:p-8">
        <label className="block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-charcoal-700/70">
            Título del documento
          </span>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm font-semibold text-charcoal-900 outline-none focus:border-gold-500"
          />
        </label>

        <label className="mt-5 block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-charcoal-700/70">
            Contenido legal / informativo
          </span>
          <textarea
            rows={18}
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            className="w-full rounded-lg border border-cream-300 bg-cream-50/50 px-4 py-3 font-mono text-[13px] leading-relaxed text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
            placeholder="Escribe aquí el texto del documento usando variables como {{nombre_cliente}}, {{cachorro}}, {{monto_separacion}}…"
          />
        </label>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        {mensaje && (
          <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
            {mensaje}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-charcoal-700/60">
            Última actualización:{" "}
            {new Date(actual.actualizadoEn).toLocaleString("es-ES", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
          <button
            type="button"
            onClick={guardar}
            disabled={guardando}
            className="rounded-full bg-charcoal-900 px-6 py-3 text-sm font-bold text-gold-300 shadow transition hover:bg-charcoal-800 disabled:opacity-50"
          >
            {guardando ? "Guardando…" : "💾 Guardar plantilla"}
          </button>
        </div>
      </section>
    </div>
  );
}
