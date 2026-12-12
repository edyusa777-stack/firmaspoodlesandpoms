import { asc, desc, eq, type SQL } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { exemplars } from "@/db/schema";
import { isAdminLoggedIn, requireAdmin } from "@/lib/auth";
import { exemplarToDTO } from "@/lib/serialize";
import {
  EXEMPLAR_STATUSES,
  type ExemplarStatus,
  type MediaItem,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function makeSlug(text: string): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "cachorro"}-${Date.now().toString(36).slice(-4)}`;
}

function sanitizeMultimedia(input: unknown): MediaItem[] {
  if (!Array.isArray(input)) return [];
  const clean: MediaItem[] = [];
  input.forEach((raw, idx) => {
    if (!raw || typeof raw !== "object") return;
    const item = raw as Record<string, unknown>;
    const url = typeof item.url === "string" ? item.url.trim() : "";
    const tipo = item.tipo === "video" ? "video" : item.tipo === "image" ? "image" : null;
    if (!url || !tipo) return;
    clean.push({
      url,
      tipo,
      orden: typeof item.orden === "number" && Number.isFinite(item.orden) ? item.orden : idx,
      key: typeof item.key === "string" ? item.key.trim() : undefined,
    });
  });
  return clean.sort((a, b) => a.orden - b.orden);
}

/**
 * GET /api/ejemplares?estado=DISPONIBLE
 * Público: muestra ejemplares disponibles y en proceso (o todos si el admin está logueado).
 */
export async function GET(req: NextRequest) {
  const admin = await isAdminLoggedIn();
  const estadoParam = req.nextUrl.searchParams.get("estado") as ExemplarStatus | null;

  const conditions: SQL[] = [];
  if (estadoParam && EXEMPLAR_STATUSES.includes(estadoParam)) {
    conditions.push(eq(exemplars.estado, estadoParam));
  } else if (!admin) {
    conditions.push(eq(exemplars.estado, "DISPONIBLE"));
  }

  const rows = await db
    .select()
    .from(exemplars)
    .where(conditions.length ? (conditions.length === 1 ? conditions[0] : undefined) : undefined)
    .orderBy(desc(exemplars.creadoEn), asc(exemplars.nombre))
    .limit(200);

  return NextResponse.json({ exemplars: rows.map(exemplarToDTO) });
}

/**
 * POST /api/ejemplares — crea un ejemplar nuevo con su galería de fotos/videos en R2 (solo admin).
 */
export async function POST(req: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const raza = typeof body.raza === "string" ? body.raza.trim() : "";
  const sexo = typeof body.sexo === "string" ? body.sexo.trim() : "";
  const color = typeof body.color === "string" ? body.color.trim() : "";
  const fechaNacimiento =
    typeof body.fechaNacimiento === "string" ? body.fechaNacimiento.trim() : "";
  const descripcion = typeof body.descripcion === "string" ? body.descripcion.trim() : "";
  const moneda = body.moneda === "USD" ? "USD" : "PEN";
  const precioTotalNum = Number(body.precioTotal);
  const montoSeparacionNum = Number(body.montoSeparacion);

  if (!nombre || !raza || !sexo || !color || !fechaNacimiento) {
    return NextResponse.json(
      { error: "Completa nombre, raza, sexo, color y fecha de nacimiento" },
      { status: 400 }
    );
  }

  if (!Number.isFinite(precioTotalNum) || precioTotalNum <= 0) {
    return NextResponse.json({ error: "El precio total debe ser mayor a 0" }, { status: 400 });
  }

  if (!Number.isFinite(montoSeparacionNum) || montoSeparacionNum <= 0) {
    return NextResponse.json(
      { error: "El monto de separación debe ser mayor a 0" },
      { status: 400 }
    );
  }

  const slugInput = typeof body.slug === "string" && body.slug.trim() ? body.slug.trim() : nombre;
  const slug = makeSlug(slugInput);
  const multimedia = sanitizeMultimedia(body.multimedia);

  const [created] = await db
    .insert(exemplars)
    .values({
      slug,
      nombre,
      raza,
      sexo,
      color,
      fechaNacimiento,
      descripcion,
      precioTotal: precioTotalNum.toFixed(2),
      montoSeparacion: montoSeparacionNum.toFixed(2),
      moneda,
      multimedia,
      estado: "DISPONIBLE",
      bloqueadoHasta: null,
    })
    .returning();

  return NextResponse.json({ ok: true, exemplar: exemplarToDTO(created) }, { status: 201 });
}
