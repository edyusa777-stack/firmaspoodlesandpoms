"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DocumentDTO, DocumentStatus, DocumentType } from "@/lib/types";
import { EstadoBadge, TipoBadge } from "./StatusBadge";

const fmt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export default function DashboardClient({ documents }: { documents: DocumentDTO[] }) {
  const [tipo, setTipo] = useState<"TODOS" | DocumentType>("TODOS");
  const [estado, setEstado] = useState<"TODOS" | DocumentStatus>("TODOS");
  const [copiado, setCopiado] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const filtrados = useMemo(
    () =>
      documents.filter(
        (d) =>
          (tipo === "TODOS" || d.tipo === tipo) && (estado === "TODOS" || d.estado === estado)
      ),
    [documents, tipo, estado]
  );

  const copiarEnlace = async (token: string) => {
    const url = `${window.location.origin}/firmar/${token}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiado(token);
    setMensaje("Enlace de firma copiado al portapapeles ✅");
    setTimeout(() => setCopiado(null), 2200);
    setTimeout(() => setMensaje(null), 3500);
  };

  const reenviar = async (id: string) => {
    setBusyId(id);
    setMensaje(null);
    try {
      const res = await fetch(`/api/documentos/${id}/reenviar`, { method: "POST" });
      const json = await res.json();
      setMensaje(
        res.ok ? "Correo reenviado al cliente ✅" : `No se pudo reenviar: ${json.error ?? "error"}`
      );
    } catch {
      setMensaje("Error de red al reenviar ❌");
    } finally {
      setBusyId(null);
      setTimeout(() => setMensaje(null), 4000);
    }
  };

  const selectCls =
    "rounded-lg border border-cream-300 bg-white px-3 py-2 text-sm text-charcoal-900 outline-none focus:border-gold-500";

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value as typeof tipo)} className={selectCls}>
            <option value="TODOS">Todos</option>
            <option value="VISITA">Visita</option>
            <option value="SEPARACION">Separación</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
          Estado
          <select value={estado} onChange={(e) => setEstado(e.target.value as typeof estado)} className={selectCls}>
            <option value="TODOS">Todos</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="FIRMADO">Firmado</option>
          </select>
        </label>
        <span className="text-sm text-charcoal-700/60">
          {filtrados.length} documento{filtrados.length === 1 ? "" : "s"}
        </span>
        {mensaje && (
          <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-semibold text-charcoal-800">
            {mensaje}
          </span>
        )}
      </div>

      {/* Tabla (desktop) */}
      <div className="hidden overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-cream-200 bg-cream-100 text-xs uppercase tracking-wider text-charcoal-700/70">
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Cachorro</th>
              <th className="px-4 py-3">Enviado</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((d) => (
              <tr key={d.id} className="border-b border-cream-100 last:border-0 hover:bg-cream-50">
                <td className="px-4 py-3"><TipoBadge tipo={d.tipo} /></td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-charcoal-900">
                    {d.datos.nombre_cliente || "—"}
                  </div>
                  <div className="text-xs text-charcoal-700/60">{d.datos.correo || d.datos.email || ""}</div>
                </td>
                <td className="px-4 py-3 text-charcoal-800">{d.datos.cachorro || "—"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-charcoal-700/70">{fmt(d.enviadoEn ?? d.creadoEn)}</td>
                <td className="px-4 py-3"><EstadoBadge estado={d.estado} /></td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/documentos/${d.id}`}
                      className="rounded-full border border-cream-300 px-3 py-1.5 text-xs font-semibold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600"
                    >
                      Ver
                    </Link>
                    <button
                      type="button"
                      onClick={() => copiarEnlace(d.token)}
                      className="rounded-full border border-cream-300 px-3 py-1.5 text-xs font-semibold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600"
                    >
                      {copiado === d.token ? "✅ Copiado" : "🔗 Enlace"}
                    </button>
                    <button
                      type="button"
                      onClick={() => reenviar(d.id)}
                      disabled={busyId === d.id || d.estado === "FIRMADO"}
                      className="rounded-full bg-charcoal-900 px-3 py-1.5 text-xs font-semibold text-gold-300 transition hover:bg-charcoal-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busyId === d.id ? "Enviando…" : "✉️ Reenviar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-charcoal-700/60">
                  No hay documentos con estos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Tarjetas (móvil) */}
      <div className="space-y-3 md:hidden">
        {filtrados.map((d) => (
          <div key={d.id} className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <TipoBadge tipo={d.tipo} />
              <EstadoBadge estado={d.estado} />
            </div>
            <div className="mt-3 text-sm font-semibold text-charcoal-900">
              {d.datos.nombre_cliente || d.datos.correo || "—"}
            </div>
            <div className="mt-1 text-xs text-charcoal-700/70">
              🐶 {d.datos.cachorro || "—"} · Enviado: {fmt(d.enviadoEn ?? d.creadoEn)}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/admin/documentos/${d.id}`}
                className="rounded-full border border-cream-300 px-3 py-1.5 text-xs font-semibold text-charcoal-800"
              >
                Ver
              </Link>
              <button
                type="button"
                onClick={() => copiarEnlace(d.token)}
                className="rounded-full border border-cream-300 px-3 py-1.5 text-xs font-semibold text-charcoal-800"
              >
                {copiado === d.token ? "✅ Copiado" : "🔗 Enlace"}
              </button>
              <button
                type="button"
                onClick={() => reenviar(d.id)}
                disabled={busyId === d.id || d.estado === "FIRMADO"}
                className="rounded-full bg-charcoal-900 px-3 py-1.5 text-xs font-semibold text-gold-300 disabled:opacity-40"
              >
                {busyId === d.id ? "Enviando…" : "✉️ Reenviar"}
              </button>
            </div>
          </div>
        ))}
        {filtrados.length === 0 && (
          <p className="rounded-2xl border border-cream-300 bg-white p-6 text-center text-sm text-charcoal-700/60">
            No hay documentos con estos filtros.
          </p>
        )}
      </div>
    </section>
  );
}
