"use client";

import { useMemo, useState } from "react";
import type { ExemplarAnnexInfo } from "@/components/BreedAnnexSheet";
import DocumentView from "@/components/DocumentView";
import Logo from "@/components/Logo";
import SignaturePad from "@/components/SignaturePad";
import type { DocumentDTO } from "@/lib/types";
import { TIPO_LABEL } from "@/lib/types";

const inputCls =
  "w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-charcoal-900 outline-none transition placeholder:text-charcoal-700/40 focus:border-gold-500 focus:ring-2 focus:ring-gold-300/40";

const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wider text-charcoal-700/70";

export default function SignFlowClient({
  doc,
  exemplar,
}: {
  doc: DocumentDTO;
  exemplar?: ExemplarAnnexInfo | null;
}) {
  const [datos, setDatos] = useState<Record<string, string>>({ ...doc.datos });
  const [firma, setFirma] = useState<string | null>(null);
  const [acepto, setAcepto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firmado, setFirmado] = useState<{ fecha: string } | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDatos((d) => ({ ...d, [k]: e.target.value }));

  const esVisita = doc.tipo === "VISITA";
  const previewDatos = useMemo(() => ({ ...doc.datos, ...datos }), [doc.datos, datos]);

  const falta = esVisita
    ? ["nombre_cliente", "dni", "correo", "telefono", "redes_sociales"].some((k) => !datos[k]?.trim())
    : false;

  const enviar = async () => {
    setEnviando(true);
    setError(null);
    try {
      const res = await fetch(`/api/documentos/${doc.token}/firmar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firma, datos }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 409 && json.firmadoEn) {
          setFirmado({ fecha: json.firmadoEn });
        } else {
          setError(json.error ?? "No se pudo registrar la firma");
        }
        return;
      }
      setFirmado({ fecha: json.document.firmadoEn });
    } catch {
      setError("Error de red. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  if (firmado) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-3xl">
            ✅
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold text-charcoal-900 sm:text-3xl">
            ¡Documento firmado correctamente!
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-700 sm:text-base">
            {TIPO_LABEL[doc.tipo]} de{" "}
            <strong>{datos.nombre_cliente || doc.datos.correo || "el cliente"}</strong> quedó
            registrado el{" "}
            <strong>
              {new Date(firmado.fecha).toLocaleString("es-ES", { dateStyle: "full", timeStyle: "medium" })}
            </strong>
            .
          </p>
          <p className="mt-2 text-xs text-charcoal-700/60">
            Se envió una notificación al administrador de Poodles &amp; Poms con la evidencia de la firma.
          </p>
          <div className="mt-8 text-left">
            <DocumentView
              titulo={doc.plantillaTitulo}
              contenido={doc.plantillaContenido}
              datos={previewDatos}
              tipo={doc.tipo}
              firma={firma ?? doc.firma}
              exemplar={exemplar}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 text-center">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-gold-600 sm:text-xs">
          Criados con amor
        </p>
        <h1 className="mt-4 font-display text-2xl font-semibold text-charcoal-900 sm:text-3xl">
          {TIPO_LABEL[doc.tipo]}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal-700/80">
          Revisa el documento, completa tus datos si corresponde y firma con el dedo o el mouse.
        </p>
      </header>

      <DocumentView
        titulo={doc.plantillaTitulo}
        contenido={doc.plantillaContenido}
        datos={previewDatos}
        tipo={doc.tipo}
        exemplar={exemplar}
      />

      {esVisita && (
        <section className="mt-8 rounded-2xl border border-cream-300 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-lg font-semibold text-charcoal-900">Tus datos</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={labelCls}>
                Nombre completo <span className="text-gold-600">*</span>
              </span>
              <input
                className={inputCls}
                placeholder="Ej: María Fernández López"
                value={datos.nombre_cliente ?? ""}
                onChange={set("nombre_cliente")}
              />
            </label>
            <label className="block">
              <span className={labelCls}>
                DNI / Documento de identidad <span className="text-gold-600">*</span>
              </span>
              <input
                className={inputCls}
                placeholder="N.º de documento"
                value={datos.dni ?? ""}
                onChange={set("dni")}
              />
            </label>
            <label className="block">
              <span className={labelCls}>
                Teléfono / WhatsApp <span className="text-gold-600">*</span>
              </span>
              <input
                className={inputCls}
                placeholder="+51 999 999 999"
                type="tel"
                value={datos.telefono ?? ""}
                onChange={set("telefono")}
              />
            </label>
            <label className="block">
              <span className={labelCls}>
                Correo electrónico <span className="text-gold-600">*</span>
              </span>
              <input
                className={inputCls}
                type="email"
                placeholder="tu@correo.com"
                value={datos.correo ?? doc.datos.correo ?? ""}
                onChange={set("correo")}
              />
            </label>
            <label className="block">
              <span className={labelCls}>
                Redes sociales <span className="text-gold-600">*</span>
              </span>
              <input
                className={inputCls}
                placeholder="Ej: @usuario (Instagram / TikTok / Facebook)"
                value={datos.redes_sociales ?? ""}
                onChange={set("redes_sociales")}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Fecha y hora de visita</span>
              <input
                className={inputCls}
                type="datetime-local"
                value={datos.fecha_visita ?? ""}
                onChange={set("fecha_visita")}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Ejemplar / cachorro de interés</span>
              <input
                className={inputCls}
                placeholder="Ej: Nala — Poodle Toy"
                value={datos.cachorro ?? ""}
                onChange={set("cachorro")}
              />
            </label>
          </div>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-cream-300 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-lg font-semibold text-charcoal-900">✍️ Firma electrónica</h2>
        <p className="mt-1 text-xs text-charcoal-700/70">
          Traza tu firma dentro del recuadro. Se guardará junto con la fecha, hora e IP de este dispositivo.
        </p>
        <div className="mt-4">
          <SignaturePad onChange={setFirma} />
        </div>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-charcoal-800">
          <input
            type="checkbox"
            checked={acepto}
            onChange={(e) => setAcepto(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-cream-300 accent-[#b8923c]"
          />
          <span>
            He leído y acepto los términos del documento. Declaro que los datos ingresados son correctos
            y que esta firma electrónica tiene la misma validez que mi firma manuscrita.
          </span>
        </label>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={enviar}
          disabled={enviando || !firma || !acepto || falta}
          className="mt-6 w-full rounded-full bg-charcoal-900 px-6 py-4 text-base font-bold text-gold-300 shadow-lg transition hover:bg-charcoal-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {enviando ? "Firmando…" : "✅ Confirmar y firmar"}
        </button>
        {(!firma || !acepto || falta) && !enviando && (
          <p className="mt-2 text-center text-xs text-charcoal-700/60">
            Para continuar: completa los datos requeridos, traza tu firma y acepta los términos.
          </p>
        )}
      </section>
    </div>
  );
}
