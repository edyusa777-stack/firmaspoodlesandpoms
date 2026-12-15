"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import DocumentView from "@/components/DocumentView";
import type { DocumentType, TemplateDTO } from "@/lib/types";
import { TIPO_LABEL } from "@/lib/types";

const inputCls =
  "w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-charcoal-900 outline-none transition placeholder:text-charcoal-700/40 focus:border-gold-500 focus:ring-2 focus:ring-gold-300/40";

const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wider text-charcoal-700/70";

function Field({
  label,
  required,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; required?: boolean }) {
  return (
    <label className="block">
      <span className={labelCls}>
        {label} {required && <span className="text-gold-600">*</span>}
      </span>
      <input {...props} className={inputCls} />
    </label>
  );
}

export default function NewDocumentClient({ templates }: { templates: TemplateDTO[] }) {
  const [tipo, setTipo] = useState<DocumentType>("VISITA");
  const [datos, setDatos] = useState<Record<string, string>>({});
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ token: string; id: string } | null>(null);
  const [copiado, setCopiado] = useState(false);

  const plantilla = useMemo(
    () => templates.find((t) => t.tipo === tipo) ?? templates[0],
    [templates, tipo]
  );

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDatos((d) => ({ ...d, [k]: e.target.value }));

  const cambiarTipo = (t: DocumentType) => {
    setTipo(t);
    setDatos({});
    setError(null);
    setResultado(null);
  };

  const subirFotoCachorro = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoFoto(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("slug", datos.cachorro?.trim() || datos.raza?.trim() || "cachorro");

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json?.item?.url) {
        setError(json?.error ?? "No se pudo subir la foto del cachorro");
        return;
      }

      setDatos((d) => ({ ...d, foto_url: json.item.url }));
    } catch {
      setError("Error de red al subir la foto.");
    } finally {
      setSubiendoFoto(false);
      e.target.value = "";
    }
  };

  const enviar = async () => {
    setEnviando(true);
    setError(null);
    try {
      const res = await fetch("/api/documentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, datos }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "No se pudo crear el documento");
        return;
      }
      setResultado({ token: json.document.token, id: json.document.id });
    } catch {
      setError("Error de red. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const copiar = async () => {
    if (!resultado) return;
    const url = `${window.location.origin}/firmar/${resultado.token}`;
    await navigator.clipboard.writeText(url).catch(() => undefined);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2200);
  };

  const linkFirma = resultado
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/firmar/${resultado.token}`
    : "";

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Formulario */}
      <section className="rounded-2xl border border-cream-300 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-cream-100 p-1.5">
          {(["VISITA", "SEPARACION"] as DocumentType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => cambiarTipo(t)}
              className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${
                tipo === t
                  ? "bg-charcoal-900 text-gold-300 shadow"
                  : "text-charcoal-700 hover:bg-white"
              }`}
            >
              {t === "VISITA" ? "🐾 Visita" : "📄 Separación"}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-display text-xl font-semibold text-charcoal-900">
          {TIPO_LABEL[tipo]}
        </h2>
        <p className="mt-1 text-sm text-charcoal-700/70">
          {tipo === "VISITA"
            ? "Ingresa el correo del visitante. El cliente completará el resto de sus datos al abrir el enlace y firmar."
            : "Completa los datos del acuerdo; el comprador solo revisará y firmará."}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {tipo === "VISITA" ? (
            <>
              <div className="sm:col-span-2">
                <Field
                  label="Correo del visitante"
                  type="email"
                  required
                  placeholder="cliente@correo.com"
                  value={datos.correo ?? ""}
                  onChange={set("correo")}
                />
              </div>
              <Field
                label="Nombre (pre-rellenado, opcional)"
                placeholder="Nombre completo"
                value={datos.nombre_cliente ?? ""}
                onChange={set("nombre_cliente")}
              />
              <Field
                label="Cachorro de interés (opcional)"
                placeholder="Ej: Nala — Poodle Toy"
                value={datos.cachorro ?? ""}
                onChange={set("cachorro")}
              />
              <div className="sm:col-span-2">
                <Field
                  label="Fecha y hora sugerida de visita (opcional)"
                  type="datetime-local"
                  value={datos.fecha_visita ?? ""}
                  onChange={set("fecha_visita")}
                />
              </div>
            </>
          ) : (
            <>
              <Field
                label="Nombre del comprador"
                required
                placeholder="Nombre completo"
                value={datos.nombre_cliente ?? ""}
                onChange={set("nombre_cliente")}
              />
              <Field
                label="DNI / Documento"
                required
                placeholder="N.º de documento"
                value={datos.dni ?? ""}
                onChange={set("dni")}
              />
              <Field
                label="Correo"
                type="email"
                required
                placeholder="comprador@correo.com"
                value={datos.correo ?? ""}
                onChange={set("correo")}
              />
              <Field
                label="Teléfono / WhatsApp"
                required
                placeholder="+51 999 999 999"
                value={datos.telefono ?? ""}
                onChange={set("telefono")}
              />
              <Field
                label="Cachorro (nombre / código)"
                required
                placeholder="Ej: Koda — PP-012"
                value={datos.cachorro ?? ""}
                onChange={set("cachorro")}
              />
              <Field
                label="Raza / Variedad"
                required
                placeholder="Ej: Pomerania / Poodle Toy"
                value={datos.raza ?? ""}
                onChange={set("raza")}
              />
              <Field
                label="Monto de separación"
                required
                placeholder="Ej: S/ 4,500.00"
                value={datos.monto_separacion ?? ""}
                onChange={set("monto_separacion")}
              />
              <Field
                label="Saldo pendiente"
                placeholder="Ej: S/ 2,000.00"
                value={datos.saldo_pendiente ?? ""}
                onChange={set("saldo_pendiente")}
              />
              <Field
                label="Fecha límite de pago"
                type="date"
                value={datos.fecha_limite ?? ""}
                onChange={set("fecha_limite")}
              />

              <div className="rounded-xl border border-cream-300 bg-cream-50/70 p-3.5">
                <span className={labelCls}>Foto del cachorro (anexo)</span>
                <div className="mt-2 flex items-center gap-3">
                  {datos.foto_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={datos.foto_url}
                      alt="Foto del cachorro"
                      className="h-14 w-14 rounded-lg border border-gold-400/70 object-cover"
                    />
                  ) : (
                    <div className="grid h-14 w-14 place-items-center rounded-lg border border-dashed border-cream-300 bg-white text-lg">
                      🐾
                    </div>
                  )}
                  <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center rounded-full border border-gold-500/70 bg-white px-3 py-1.5 text-xs font-bold text-charcoal-900 transition hover:bg-gold-50">
                      <span>{subiendoFoto ? "Subiendo…" : "📷 Subir foto"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={subirFotoCachorro}
                        disabled={subiendoFoto}
                        className="hidden"
                      />
                    </label>
                    <p className="mt-1 text-[11px] text-charcoal-700/70">
                      {datos.foto_url ? "Foto lista para el anexo" : "JPG, PNG, WEBP o GIF"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block">
                  <span className={labelCls}>Observaciones</span>
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Cláusulas adicionales, condiciones de entrega, etc."
                    value={datos.observaciones ?? ""}
                    onChange={set("observaciones")}
                  />
                </label>
              </div>
            </>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={enviar}
          disabled={enviando || subiendoFoto}
          className="mt-6 w-full rounded-full bg-charcoal-900 px-6 py-3.5 text-sm font-bold text-gold-300 shadow transition hover:bg-charcoal-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando ? "Guardando y enviando…" : "💾 Guardar y enviar por correo"}
        </button>

        {resultado && (
          <div className="mt-6 rounded-xl border border-gold-300 bg-gold-300/10 p-4">
            <p className="text-sm font-bold text-charcoal-900">✅ Documento creado y correo enviado</p>
            <p className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-xs text-charcoal-800">
              {linkFirma}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copiar}
                className="rounded-full border border-charcoal-900 px-4 py-2 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-gold-300"
              >
                {copiado ? "✅ Enlace copiado" : "🔗 Copiar enlace de firma"}
              </button>
              <Link
                href={`/admin/documentos/${resultado.id}`}
                className="rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-bold text-charcoal-800 transition hover:border-gold-400"
              >
                Ver documento
              </Link>
              <button
                type="button"
                onClick={() => {
                  setResultado(null);
                  setDatos({});
                }}
                className="rounded-full px-4 py-2 text-xs font-bold text-gold-600 underline"
              >
                Crear otro
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Vista previa en tiempo real */}
      <section>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-charcoal-700/60">
          Vista previa en tiempo real (plantilla aplicada)
        </p>
        <div className="lg:sticky lg:top-24">
          <DocumentView
            titulo={plantilla?.titulo ?? ""}
            contenido={plantilla?.contenido ?? ""}
            datos={datos}
            tipo={tipo}
          />
        </div>
      </section>
    </div>
  );
}
