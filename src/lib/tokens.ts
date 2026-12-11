import { createHmac, randomBytes, timingSafeEqual } from "crypto";

/** Token público único del enlace de firma: /firmar/[token] */
export function generateToken(): string {
  return randomBytes(24).toString("base64url");
}

const secret = () => process.env.ADMIN_PASSWORD || "poodles-poms-dev-secret";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

/** Cookie de sesión firmada con HMAC-SHA256 (expira incluida en el payload). */
export function createSessionToken(): string {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = `admin.${expires}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [who, expiresStr, sig] = parts;
  if (who !== "admin") return false;
  const expires = Number(expiresStr);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  const expected = createHmac("sha256", secret())
    .update(`${who}.${expiresStr}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Comparación de contraseñas en tiempo constante. */
export function safeCompare(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
