import { NextRequest, NextResponse } from "next/server";
import { setAdminSession } from "@/lib/auth";
import { safeCompare } from "@/lib/tokens";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const expected = process.env.ADMIN_PASSWORD || "admin123";
  const password = typeof body.password === "string" ? body.password : "";
  if (!password || !safeCompare(password, expected)) {
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
  }
  await setAdminSession();
  return NextResponse.json({ ok: true });
}
