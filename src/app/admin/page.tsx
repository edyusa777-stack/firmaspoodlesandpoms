import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import DashboardClient from "@/components/DashboardClient";
import { documentToDTO } from "@/lib/serialize";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [totalRow] = await db.select({ n: count() }).from(documents);
  const [pendRow] = await db
    .select({ n: count() })
    .from(documents)
    .where(eq(documents.estado, "PENDIENTE"));
  const [firmRow] = await db
    .select({ n: count() })
    .from(documents)
    .where(eq(documents.estado, "FIRMADO"));

  const rows = await db
    .select()
    .from(documents)
    .orderBy(desc(documents.creadoEn))
    .limit(300);

  const stats = [
    { label: "Total documentos", value: totalRow.n, icon: "📚", cls: "bg-cream-100 text-charcoal-900" },
    { label: "Pendientes de firma", value: pendRow.n, icon: "⏳", cls: "bg-gold-300/20 text-gold-600" },
    { label: "Firmados", value: firmRow.n, icon: "✅", cls: "bg-emerald-50 text-emerald-700" },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-charcoal-900">Dashboard</h1>
          <p className="mt-1 text-sm text-charcoal-700/70">
            Documentos de visita y separación emitidos por Poodles &amp; Poms.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/ejemplares"
            className="rounded-full border border-cream-300 bg-white px-5 py-3 text-sm font-bold text-charcoal-900 shadow-sm transition hover:border-gold-400 hover:text-gold-600"
          >
            🐾 Ejemplares y turnos
          </Link>
          <Link
            href="/admin/nuevo"
            className="rounded-full bg-charcoal-900 px-5 py-3 text-sm font-bold text-gold-300 shadow transition hover:bg-charcoal-800"
          >
            ＋ Nuevo documento
          </Link>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-cream-300 bg-white p-5 shadow-sm"
          >
            <div className={`inline-grid h-10 w-10 place-items-center rounded-xl text-lg ${s.cls}`}>
              {s.icon}
            </div>
            <p className="mt-3 font-display text-3xl font-semibold text-charcoal-900">{s.value}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-charcoal-700/60">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <DashboardClient documents={rows.map(documentToDTO)} />
    </div>
  );
}
