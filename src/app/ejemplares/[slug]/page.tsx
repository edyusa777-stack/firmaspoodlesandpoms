"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Logo from "@/components/Logo";
import type { ExemplarDTO, ReservationRequestDTO } from "@/lib/types";

type QueueResponse = {
  exemplar: ExemplarDTO;
  turnoActivo: ReservationRequestDTO | null;
  cola: ReservationRequestDTO[];
  totalEnCola: number;
};

export default function EjemplarDetallePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const [data, setData] = useState<QueueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);

  // Formulario de turno
  const [nombreCliente, setNombreCliente] = useState("");
  const [dni, setDni] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [distrito, setDistrito] = useState("");
  const [notas, setNotas] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdRequest, setCreatedRequest] = useState<ReservationRequestDTO | null>(null);

  const loadData = useCallback(async () => {
    if (!slug) return;
    try {
      const res = await fetch(`/api/ejemplares/${encodeURIComponent(slug)}/solicitar`, {
        cache: "no-store",
      });
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/ejemplares/${encodeURIComponent(slug)}/solicitar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombreCliente,
          dni,
          telefono,
          email,
          distrito,
          notas,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "No se pudo registrar tu solicitud");
        return;
      }
      setCreatedRequest(json.request);
      setNombreCliente("");
      setDni("");
      setTelefono("");
      setEmail("");
      setDistrito("");
      setNotas("");
      await loadData();
    } catch {
      setErrorMsg("Error de conexión al registrar tu turno");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream-50 p-6">
        <p className="text-sm font-semibold text-charcoal-700">Cargando ficha del ejemplar...</p>
      </main>
    );
  }

  if (notFound || !data) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-cream-50 p-6 text-center">
        <h1 className="font-display text-3xl font-semibold text-charcoal-900">
          Ejemplar no encontrado
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          El enlace puede haber cambiado o el ejemplar ya no está publicado.
        </p>
        <Link
          href="/ejemplares"
          className="mt-6 rounded-full bg-charcoal-900 px-6 py-3 text-xs font-bold uppercase tracking-wider text-gold-300"
        >
          Volver al catálogo
        </Link>
      </main>
    );
  }

  const { exemplar, cola, totalEnCola } = data;
  const mediaList = exemplar.multimedia;
  const activeMedia = mediaList[selectedMediaIdx] ?? mediaList[0] ?? null;

  return (
    <main className="min-h-screen bg-cream-50">
      <header className="border-b border-cream-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <Link
            href="/ejemplares"
            className="rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-bold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600"
          >
            ← Ver todos los ejemplares
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-12">
        {/* Columna izquierda: Galería + detalles del ejemplar */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[2rem] border border-cream-300 bg-white shadow-sm">
            <div className="relative aspect-[4/3] w-full bg-cream-100">
              {activeMedia ? (
                activeMedia.tipo === "video" ? (
                  <video
                    key={activeMedia.url}
                    src={activeMedia.url}
                    controls
                    playsInline
                    className="h-full w-full object-contain bg-charcoal-900"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeMedia.url}
                    alt={exemplar.nombre}
                    className="h-full w-full object-cover"
                  />
                )
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-charcoal-700/50">
                  Sin fotos o videos cargados aún
                </div>
              )}
            </div>

            {mediaList.length > 1 && (
              <div className="flex gap-3 overflow-x-auto border-t border-cream-200 p-4">
                {mediaList.map((item, idx) => (
                  <button
                    key={`${item.url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedMediaIdx(idx)}
                    className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === selectedMediaIdx
                        ? "border-gold-500 ring-2 ring-gold-300/50"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    {item.tipo === "video" ? (
                      <div className="flex h-full w-full items-center justify-center bg-charcoal-900 text-[10px] font-bold text-gold-300">
                        ▶ VIDEO
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.url} alt="" className="h-full w-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 rounded-[2rem] border border-cream-300 bg-white p-7 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600">
                {exemplar.raza}
              </p>
              <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-bold text-charcoal-800">
                Estado: {exemplar.estado.replace("_", " ")}
              </span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              {exemplar.nombre}
            </h1>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-cream-200 bg-cream-50 p-3.5">
                <p className="text-[11px] uppercase text-charcoal-700/70">Sexo</p>
                <p className="mt-0.5 text-sm font-bold text-charcoal-900">{exemplar.sexo}</p>
              </div>
              <div className="rounded-2xl border border-cream-200 bg-cream-50 p-3.5">
                <p className="text-[11px] uppercase text-charcoal-700/70">Color</p>
                <p className="mt-0.5 text-sm font-bold text-charcoal-900">{exemplar.color}</p>
              </div>
              <div className="rounded-2xl border border-cream-200 bg-cream-50 p-3.5">
                <p className="text-[11px] uppercase text-charcoal-700/70">Nacimiento</p>
                <p className="mt-0.5 text-sm font-bold text-charcoal-900">
                  {exemplar.fechaNacimiento}
                </p>
              </div>
            </div>

            {exemplar.descripcion && (
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-charcoal-700">
                {exemplar.descripcion}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-charcoal-900 p-5 text-white">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-cream-200/70">
                  Valor total del ejemplar
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {exemplar.moneda} {exemplar.precioTotal}
                </p>
              </div>
              <div className="border-l border-white/15 pl-4">
                <p className="text-[11px] uppercase tracking-wider text-gold-300">
                  Monto de separación
                </p>
                <p className="mt-1 text-2xl font-bold text-gold-300">
                  {exemplar.moneda} {exemplar.montoSeparacion}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Columna derecha: Cola cronológica y formulario de solicitud */}
        <div className="lg:col-span-5">
          <div className="rounded-[2rem] border border-cream-300 bg-white p-7 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-600">
              Asignación por orden de llegada
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-charcoal-900">
              Solicitar turno de separación
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-charcoal-700">
              Las solicitudes se atienden estrictamente por orden cronológico. Si eres el primero,
              tendrás prioridad activa por 48 horas para formalizar tu acuerdo de separación; si ya
              hay un turno activo, quedarás en lista de espera automática.
            </p>

            {/* Resumen de cola actual */}
            <div className="mt-5 rounded-2xl border border-cream-200 bg-cream-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-charcoal-900">
                  Turnos en cola: {totalEnCola}
                </span>
                <span className="text-[11px] font-semibold text-gold-600">
                  {totalEnCola === 0 ? "¡Serás el #1 activo!" : `Tu posición será #${totalEnCola + 1}`}
                </span>
              </div>

              {cola.length > 0 && (
                <ul className="mt-3 space-y-2 border-t border-cream-200 pt-3">
                  {cola.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between text-xs text-charcoal-800"
                    >
                      <span>
                        <strong>#{item.posicionCola}</strong> · {item.nombreCliente}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          item.estado === "ACTIVO"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.estado === "ACTIVO" ? "TURNO ACTIVO" : "EN ESPERA"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {createdRequest && (
              <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900">
                <p className="font-bold">
                  ¡Turno registrado con éxito! Código: {createdRequest.codigo}
                </p>
                <p className="mt-1">
                  Posición en cola: <strong>#{createdRequest.posicionCola}</strong> (
                  {createdRequest.estado === "ACTIVO"
                    ? "Turno activo con prioridad"
                    : "En lista de espera"}
                  ). Te enviamos un correo con los detalles.
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            {exemplar.estado === "SEPARADO" || exemplar.estado === "ENTREGADO" ? (
              <div className="mt-6 rounded-2xl border border-cream-300 bg-cream-100 p-5 text-center text-xs font-semibold text-charcoal-800">
                Este ejemplar ya cuenta con una separación confirmada y no admite más turnos por el
                momento.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={nombreCliente}
                    onChange={(e) => setNombreCliente(e.target.value)}
                    placeholder="Ej. María Fernanda López"
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal-800">
                      DNI / Documento
                    </label>
                    <input
                      type="text"
                      value={dni}
                      onChange={(e) => setDni(e.target.value)}
                      placeholder="Opcional ahora"
                      className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal-800">
                      WhatsApp / Teléfono *
                    </label>
                    <input
                      type="tel"
                      required
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+51 999 999 999"
                      className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal-800">
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal-800">
                      Distrito / Ciudad
                    </label>
                    <input
                      type="text"
                      value={distrito}
                      onChange={(e) => setDistrito(e.target.value)}
                      placeholder="Ej. Miraflores, Lima"
                      className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal-800">
                    Comentario o consulta (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Indícanos si deseas agendar videollamada o visita presencial"
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-gold-500 focus:bg-white"
                  />
                </div>

                <button
