import { desc, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, documents } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { auditLogToDTO, documentToDTO } from "@/lib/serialize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/documentos/[id] — detalle del documento + logs de auditoría (admin). */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await ctx.params;
  const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const row = await db.query.documents.findFirst({
    where: esUuid ? or(eq(documents.id, id), eq(documents.token, id)) : eq(documents.token, id),
  });
  if (!row) return NextResponse.json({ error: "Documento no encontrado" }, { status: 404 });

  const logs = await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.documentoId, row.id))
    .orderBy(desc(auditLogs.creadoEn));

  return NextResponse.json({ document: documentToDTO(row), logs: logs.map(auditLogToDTO) });
}
