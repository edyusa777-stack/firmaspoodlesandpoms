import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSessionToken, verifySessionToken } from "./tokens";

export const SESSION_COOKIE = "pp_session";

export async function isAdminLoggedIn(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function setAdminSession(): Promise<void> {
  const store = await cookies();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  store.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    // Solo marked secure cuando la app se sirve por HTTPS (p. ej. Cloudflare Pages)
    secure: appUrl.startsWith("https://"),
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Para route handlers protegidos: devuelve 401 si no hay sesión de admin. */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  return null;
}
