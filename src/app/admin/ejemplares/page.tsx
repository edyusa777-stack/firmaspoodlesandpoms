"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Logo from "@/components/Logo";
import type { ExemplarDTO, MediaItem, ReservationRequestDTO } from "@/lib/types";

type QueueDetail = {
  exemplar: ExemplarDTO;
  cola: ReservationRequestDTO[];
  totalEnCola: number;
};

export default function AdminEjemplaresPage() {
  const [exemplars, setExemplars] = useState<ExemplarDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [queueData, setQueueData] = useState<QueueDetail | null>(null);

  // Formulario nuevo ejemplar
  const [nombre, setNombre] = useState("");
  const [raza, setRaza] = useState("Poodle Toy");
  const [sexo, setSexo] = useState("Macho");
  const [color, setColor] = useState("Rojo Pimentón");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [precioTotal, setPrecioTotal] = useState("");
  const [montoSeparacion, setMontoSeparacion] = useState("");
  const [moneda, setMoneda] = useState<"PEN" | "USD">("PEN");
  const [descripcion, setDescripcion] = useState("");
  const [multimedia, setMultimedia] = useState<MediaItem[]>([]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [dniOverrides, setDniOverrides] = useState<Record<string, string>>({});

  const loadExemplars = useCallback(async () => {
    try {
      const res = await fetch("/api/ejemplares", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && Array.isArray(json.exemplars)) {
        setExemplars(json.exemplars);
        setSelectedSlug((prev) => prev || json.exemplars[0]?.slug || "");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadQueue = useCallback(async (slug: string) => {
    if (!slug) {
      setQueueData(null);
      return;
    }
    const res = await fetch(`/api/ejemplares/${encodeURIComponent(slug)}/solicitar`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      setQueueData(json);
    }
  }, []);

  useEffect(() => {
    loadExemplars();
  }, [loadExemplars]);

  useEffect(() => {
    if (selectedSlug) {
      loadQueue(selectedSlug);
    }
  }, [selectedSlug, loadQueue]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setFeedback(null);
    setUploading(true);

    try {
      const slugHint = nombre.trim() || "ejemplar";
      const uploadedItems: MediaItem[] = [];

      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("slug", slugHint);

        const res = await fetch("/api/media/upload", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) {
          setFeedback({
            type: "err",
            text: json.error || `Error al subir ${file.name}`,
          });
          continue;
        }
        if (json.item) {
          uploadedItems.push({
            ...json.item,
            orden: multimedia.length + uploadedItems.length,
          });
        }
      }

      if (uploadedItems.length > 0) {
        setMultimedia((prev) => [...prev, ...uploadedItems]);
        setFeedback({
          type: "ok",
          text: `${uploadedItems.length} archivo(s) subido(s) a Cloudflare R2.`,
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Error de red al subir archivos a R2" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeMedia(idx: number) {
    setMultimedia((prev) =>
      prev.filter((_, i) => i !== idx).map((item, i) => ({ ...item, orden: i }))
    );
  }

  async function handleCreateExemplar(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);

    try {
      const res = await fetch("/api/ejemplares", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          raza,
          sexo,
          color,
          fechaNacimiento,
          precioTotal: Number(precioTotal),
          montoSeparacion: Number(montoSeparacion),
          moneda,
          descripcion,
          multimedia,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "No se pudo crear el ejemplar" });
        return;
      }

      setNombre("");
      setFechaNacimiento("");
      setPrecioTotal("");
      setMontoSeparacion("");
      setDescripcion("");
      setMultimedia([]);
      setFeedback({
        type: "ok",
        text: `Ejemplar "${json.exemplar.nombre}" publicado en el catálogo.`,
      });
      setSelectedSlug(json.exemplar.slug);
      await loadExemplars();
    } catch {
      setFeedback({ type: "err", text: "Error al guardar el ejemplar" });
    } finally {
      setSaving(false);
    }
  }

  async function handleTurnAction(
    solicitudId: string,
    accion: "APROBAR" | "AVANZAR_COLA",
    motivo?: "EXPIRADO" | "CANCELADO"
  ) {
    setFeedback(null);
    setActionLoadingId(solicitudId);

    try {
      const res = await fetch(`/api/ejemplares/solicitudes/${encodeURIComponent(solicitudId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accion,
          motivo,
          dni: dniOverrides[solicitudId],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "No se pudo ejecutar la acción" });
        return;
      }

      setFeedback({
        type: "ok",
        text:
          accion === "APROBAR"
            ? `Acuerdo de separación generado y enviado a firma (token: ${json.document?.token ?? ""}).`
            : "Turno actualizado y cola cronológica avanzada.",
      });

      await Promise.all([loadExemplars(), selectedSlug ? loadQueue(selectedSlug) : Promise.resolve()]);
    } catch {
      setFeedback({ type: "err", text: "Error de conexión al actualizar el turno" });
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-cream-50">
      <header className="border-b border-cream-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/admin">
            <Logo size="md" />
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin"
              className="rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-bold text-charcoal-800 hover:border-gold-400"
            >
              Documentos
            </Link>
            <Link
              href="/ejemplares"
              className="rounded-full bg-gold-500 px-4 py-2 text-xs font-bold text-charcoal-900 hover:bg-gold-400"
            >
              Ver catálogo público
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-10 px-6 py-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600">
            Administración · R2 &amp; Cola de Turnos
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-charcoal-900 sm:text-4xl">
            Ejemplares y <span className="italic text-gold-500">solicitudes de turno</span>
          </h1>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl border p-4 text-xs font-semibold ${
              feedback.type === "ok"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Formulario crear ejemplar + upload R2 */}
          <section className="lg:col-span-6">
            <form
              onSubmit={handleCreateExemplar}
              className="space-y-4 rounded-[2rem] border border-cream-300 bg-white p-7 shadow-sm"
            >
              <h2 className="font-display text-2xl font-semibold text-charcoal-900">
                Publicar nuevo ejemplar
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Romeo"
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">Raza *</label>
                  <input
                    type="text"
                    required
                    value={raza}
                    onChange={(e) => setRaza(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">Sexo *</label>
                  <select
                    value={sexo}
                    onChange={(e) => setSexo(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3 py-2.5 text-sm text-charcoal-900"
                  >
                    <option value="Macho">Macho</option>
                    <option value="Hembra">Hembra</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">Color *</label>
                  <input
                    type="text"
                    required
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">Nacimiento *</label>
                  <input
                    type="text"
                    required
                    value={fechaNacimiento}
                    onChange={(e) => setFechaNacimiento(e.target.value)}
                    placeholder="Ej. 15/10/2026"
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-cream-50/60 px-3.5 py-2.5 text-sm text-charcoal-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800">Moneda</label>
                  <select
                    value={moneda}
                    onChange={(e) => setMoneda(e.target.value === "USD" ? "USD" : "PEN")}
                    className="mt-1 w-full rounded-xl border border-cream-3
