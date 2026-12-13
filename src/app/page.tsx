import Link from "next/link";
import Logo from "@/components/Logo";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-cream-50">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <Logo size="lg" />
          <h1 className="mt-8 font-display text-4xl font-semibold leading-[1.08] text-charcoal-900 sm:text-5xl">
            Gestión documental &amp;{" "}
            <span className="italic text-gold-500">firma electrónica</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-charcoal-700 sm:text-lg">
            Plataforma privada de <strong>Poodles &amp; Poms</strong> para emitir actas de visita y
            contratos de separación, con enlaces únicos de firma táctil y evidencia de auditoría
            (firma, fecha/hora e IP).
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="rounded-full bg-charcoal-900 px-6 py-3.5 text-sm font-bold text-gold-300 shadow-lg transition hover:bg-charcoal-800"
            >
              🐾 Acceso administrador
            </Link>
            <Link
              href="/ejemplares"
              className="rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-bold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600"
            >
              Ver ejemplares
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-bold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600"
            >
              Iniciar sesión
            </Link>
          </div>
          <p className="mt-6 text-xs text-charcoal-700/60">
            ¿Recibiste un enlace de firma? Ábrelo directamente desde tu correo — no necesitas cuenta.
          </p>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2.5rem] bg-gold-300/30" aria-hidden="true" />
          <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[2rem] border border-cream-300 bg-gradient-to-br from-cream-50 via-cream-100 to-gold-300/35 p-8 shadow-[0_30px_80px_rgba(29,26,23,0.14)] sm:min-h-[380px] sm:p-10">
            <div>
              <span className="inline-block rounded-full border border-gold-400/50 bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600">
                Poodles &amp; Poms · Estudio
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold leading-snug text-charcoal-900 sm:text-3xl">
                Respaldo digital y{" "}
                <span className="italic text-gold-600">transparencia en cada entrega</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal-700">
                Centraliza actas de visita, turnos de separación y acuerdos firmados con registro
                verificable en un solo lugar.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-2xl border border-cream-300/90 bg-white/85 p-3.5">
                <p className="font-bold uppercase tracking-wider text-gold-600">Turnos</p>
                <p className="mt-1 font-semibold text-charcoal-900">Orden cronológico claro</p>
              </div>
              <div className="rounded-2xl border border-cream-300/90 bg-white/85 p-3.5">
                <p className="font-bold uppercase tracking-wider text-gold-600">Respaldo</p>
                <p className="mt-1 font-semibold text-charcoal-900">Expediente digital seguro</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-4 left-6 rounded-2xl border border-cream-300 bg-white/95 px-5 py-3 shadow-lg backdrop-blur">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold-600">
              Evidencia legal
            </p>
            <p className="mt-0.5 text-sm font-semibold text-charcoal-900">
              Firma + timestamp + IP
            </p>
          </div>
        </div>
      </div>

      <footer className="border-t border-cream-200 py-6 text-center text-xs text-charcoal-700/60">
        © {new Date().getFullYear()} Poodles &amp; Poms — Criadero &amp; Boutique Exclusiva de Caninos
      </footer>
    </main>
  );
}
