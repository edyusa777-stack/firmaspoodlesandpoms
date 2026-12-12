import { Resend } from "resend";
import { TIPO_LABEL, type DocumentDTO, type DocumentType } from "./types";

let resendClient: Resend | null = null;

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  resendClient ??= new Resend(key);
  return resendClient;
}

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

function fromAddress(): string {
  const configured = process.env.RESEND_FROM?.trim();
  if (!configured) {
    return "Poodles & Poms <no-reply@firmas.goklic.online>";
  }
  if (configured.includes("<") && configured.includes(">")) {
    return configured;
  }
  return `Poodles & Poms <${configured}>`;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const BTN =
  "display:inline-block;background:#1d1a17;color:#e3c878;padding:14px 30px;border-radius:999px;" +
  "text-decoration:none;font-weight:bold;letter-spacing:1px;font-size:14px;";

function layoutHtml(inner: string): string {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#faf6ee;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px;">
<tr><td align="center">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e9dfc8;">
    <tr><td style="background:#1d1a17;padding:26px 20px;text-align:center;">
      <div style="color:#e3c878;font-size:15px;letter-spacing:5px;font-family:Georgia,serif;">🐾 POODLES &amp; POMS</div>
      <div style="color:#faf6ee;font-size:10px;letter-spacing:3px;margin-top:6px;font-family:Helvetica,Arial,sans-serif;">CRIADOS CON AMOR</div>
    </td></tr>
    <tr><td style="padding:34px 32px;color:#2a2622;font-size:15px;line-height:1.65;font-family:Helvetica,Arial,sans-serif;">${inner}</td></tr>
    <tr><td style="padding:16px;text-align:center;background:#faf6ee;color:#9a7a2e;font-size:11px;font-family:Helvetica,Arial,sans-serif;">
      Poodles &amp; Poms · Documento generado electrónicamente · Este mensaje es confidencial
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

const h2 = (t: string) =>
  `<h2 style="font-family:Georgia,'Times New Roman',serif;color:#1d1a17;font-size:22px;margin:0 0 14px;">${t}</h2>`;

function signUrl(token: string): string {
  return `${appUrl()}/firmar/${token}`;
}

/* ------------------------------------------------------------------ */
/* 1) Correo al CLIENTE con el enlace único de firma                  */
/* ------------------------------------------------------------------ */
export async function sendClientSignEmail(params: {
  to: string;
  nombre: string;
  tipo: DocumentType;
  token: string;
  cachorro?: string | null;
}): Promise<{ skipped: boolean }> {
  const { to, nombre, tipo, token, cachorro } = params;
  const url = signUrl(token);
  const tipoLabel = TIPO_LABEL[tipo];
  const html = layoutHtml(`
    ${h2(`Hola, ${esc(nombre)} 🐾`)}
    <p>Tienes un <strong>${esc(tipoLabel)}</strong> pendiente de firma de <strong>Poodles &amp; Poms</strong>.${
      cachorro ? `<br>Ejemplar asociado: <strong>${esc(cachorro)}</strong>.` : ""
    }</p>
    <p>Revisa el documento y firma electrónicamente desde cualquier dispositivo (celular o computadora):</p>
    <p style="text-align:center;margin:30px 0;"><a href="${url}" style="${BTN}">✍️ Revisar y firmar documento</a></p>
    <p style="font-size:12px;color:#8a8177;">Si el botón no funciona, abre este enlace único y personal:<br>
    <a href="${url}" style="color:#9a7a2e;word-break:break-all;">${url}</a></p>
    <p style="font-size:12px;color:#8a8177;">⚠️ No compartas este enlace: permite firmar el documento en tu nombre.</p>
  `);
  const client = getResend();
  if (!client) {
    console.log(`[mail] RESEND_API_KEY no configurada. Correo a cliente omitido → ${to} | ${url}`);
    return { skipped: true };
  }
  const { error } = await client.emails.send({
    from: fromAddress(),
    to,
    subject: `✍️ Firma pendiente: ${tipoLabel} — Poodles & Poms`,
    html,
  });
  if (error) throw new Error(`Resend (cliente): ${error.message}`);
  return { skipped: false };
}

/* ------------------------------------------------------------------ */
/* 2) Correo de NOTIFICACIÓN AL ADMIN cuando el cliente firma          */
/* ------------------------------------------------------------------ */
export async function sendAdminSignedEmail(params: {
  to: string;
  doc: DocumentDTO;
}): Promise<{ skipped: boolean }> {
  const { to, doc } = params;
  const tipoLabel = TIPO_LABEL[doc.tipo];
  const nombre = doc.datos.nombre_cliente || doc.datos.correo || "Cliente";
  const cachorro = doc.datos.cachorro || "—";
  const fecha = doc.firmadoEn
    ? new Date(doc.firmadoEn).toLocaleString("es-ES", { dateStyle: "full", timeStyle: "medium" })
    : new Date().toLocaleString("es-ES", { dateStyle: "full", timeStyle: "medium" });
  const urlAdmin = `${appUrl()}/admin/documentos/${doc.id}`;
  const html = layoutHtml(`
    ${h2(`🔔 Documento firmado: ${esc(tipoLabel)}`)}
    <table cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;border-collapse:collapse;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;color:#8a8177;width:40%;">Tipo</td><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;"><strong>${esc(tipoLabel)}</strong></td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;color:#8a8177;">Cliente</td><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;"><strong>${esc(nombre)}</strong></td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;color:#8a8177;">DNI</td><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;">${esc(doc.datos.dni || "—")}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;color:#8a8177;">Cachorro</td><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;">${esc(cachorro)}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;color:#8a8177;">Fecha / hora de firma</td><td style="padding:8px 0;border-bottom:1px solid #f3ecdd;">${esc(fecha)}</td></tr>
      <tr><td style="padding:8px 0;color:#8a8177;">IP</td><td style="padding:8px 0;">${esc(doc.ip || "—")}</td></tr>
    </table>
    <p style="text-align:center;margin:30px 0;"><a href="${urlAdmin}" style="${BTN}">📄 Abrir documento firmado en el panel</a></p>
    <p style="font-size:12px;color:#8a8177;text-align:center;">Token: <code>${esc(doc.token)}</code></p>
  `);
  const client = getResend();
  if (!client) {
    console.log(`[mail] RESEND_API_KEY no configurada. Notificación al admin omitida → ${to}`);
    return { skipped: true };
  }
  const { error } = await client.emails.send({
    from: fromAddress(),
    to,
    subject: `🔔 Firmado: ${tipoLabel} — ${nombre}${cachorro !== "—" ? ` (${cachorro})` : ""}`,
    html,
  });
  if (error) throw new Error(`Resend (admin): ${error.message}`);
  return { skipped: false };
}

/* ------------------------------------------------------------------ */
/* 3) Correo de CONFIRMACIÓN al cliente tras firmar (opcional)        */
/* ------------------------------------------------------------------ */
export async function sendClientConfirmationEmail(params: {
  to: string;
  nombre: string;
  doc: DocumentDTO;
}): Promise<{ skipped: boolean }> {
  const { to, nombre, doc } = params;
  const tipoLabel = TIPO_LABEL[doc.tipo];
  const fecha = doc.firmadoEn
    ? new Date(doc.firmadoEn).toLocaleString("es-ES", { dateStyle: "full", timeStyle: "medium" })
    : new Date().toLocaleString("es-ES");
  const url = signUrl(doc.token);
  const html = layoutHtml(`
    ${h2(`✅ Documento firmado correctamente`)}
    <p>Hola, ${esc(nombre)}. Tu <strong>${esc(tipoLabel)}</strong> fue firmado electrónicamente el <strong>${esc(fecha)}</strong>.</p>
    <p>Puedes consultar el documento y su evidencia de auditoría en cualquier momento:</p>
    <p style="text-align:center;margin:30px 0;"><a href="${url}" style="${BTN}">📄 Ver mi documento firmado</a></p>
    <p style="font-size:12px;color:#8a8177;">Gracias por confiar en Poodles &amp; Poms 🐾</p>
  `);
  const client = getResend();
  if (!client) return { skipped: true };
  const { error } = await client.emails.send({
    from: fromAddress(),
    to,
    subject: `✅ Firmado: ${tipoLabel} — Poodles & Poms`,
    html,
  });
  if (error) throw new Error(`Resend (confirmación): ${error.message}`);
  return { skipped: false };
}

/* ------------------------------------------------------------------ */
/* 4) Correo de REGISTRO DE TURNO / COLA DE SEPARACIÓN               */
/* ------------------------------------------------------------------ */
export async function sendReservationQueueEmail(params: {
  to: string;
  nombre: string;
  codigo: string;
  ejemplarNombre: string;
  posicionCola: number;
  esActivo: boolean;
  expiraEn?: string | null;
  slugEjemplar: string;
}): Promise<{ skipped: boolean }> {
  const { to, nombre, codigo, ejemplarNombre, posicionCola, esActivo, expiraEn, slugEjemplar } = params;
  const urlEjemplar = `${appUrl()}/ejemplares/${slugEjemplar}`;
  const expiraTexto = expiraEn
    ? new Date(expiraEn).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" })
    : null;

  const estadoHtml = esActivo
    ? `<p>Tu turno está <strong>ACTIVO (Posición #${posicionCola})</strong> para separar a <strong>${esc(ejemplarNombre)}</strong>.${
        expiraTexto ? `<br>Ventana de prioridad vigente hasta: <strong>${esc(expiraTexto)}</strong>.` : ""
      }</p>`
    : `<p>Quedaste registrado en la <strong>cola cronológica (Posición #${posicionCola})</strong> para <strong>${esc(ejemplarNombre)}</strong>. Si el turno anterior no concreta dentro de su plazo, tu turno avanzará automáticamente.</p>`;

  const html = layoutHtml(`
    ${h2(`🐾 Solicitud ${esc(codigo)} registrada`)}
    <p>Hola, ${esc(nombre)}.</p>
    ${estadoHtml}
    <p style="text-align:center;margin:28px 0;"><a href="${urlEjemplar}" style="${BTN}">🐶 Ver ficha y estado de cola</a></p>
    <p style="font-size:12px;color:#8a8177;">Código de seguimiento: <code>${esc(codigo)}</code></p>
  `);

  const client = getResend();
  if (!client) {
    console.log(`[mail] RESEND_API_KEY no configurada. Correo de turno omitido → ${to} | ${codigo}`);
    return { skipped: true };
  }
  const { error } = await client.emails.send({
    from: fromAddress(),
    to,
    subject: `🐾 Turno #${posicionCola} (${codigo}): ${ejemplarNombre} — Poodles & Poms`,
    html,
  });
  if (error) throw new Error(`Resend (turno): ${error.message}`);
  return { skipped: false };
}

/* ------------------------------------------------------------------ */
/* 5) Webhook opcional (WhatsApp / Telegram / Zapier...)              */
/* ------------------------------------------------------------------ */
export async function notifyWebhook(payload: Record<string, unknown>): Promise<void> {
  const url = process.env.WEBHOOK_NOTIFY_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "poodles-and-poms",
        event: "documento.firmado",
        at: new Date().toISOString(),
        ...payload,
      }),
    });
  } catch (err) {
    console.error("[webhook] error enviando notificación:", err);
  }
}
