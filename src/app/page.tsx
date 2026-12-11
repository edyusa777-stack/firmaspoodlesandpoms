import Image from "next/image";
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
          <div className="relative overflow-hidden rounded-[2rem] border border-cream-300 shadow-[0_30px_80px_rgba(29,26,23,0.18)]">
            <Image
              src="/images/brand-hero.jpg"
              alt="Poodle y Pomerania en estudio crema de Poodles & Poms"
              width={1200}
              height={900}
              priority
              className="h-auto w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-4 left-6 rounded-2xl border border-cream-300 bg-white/95 px-5 py-3 shadow-lg backdrop-blur">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold-600">Evidencia legal</p>
            <p className="mt-0.5 text-sm font-semibold text-charcoal-900">Firma + timestamp + IP</p>
          </div>
        </div>
      </div>

      <footer className="border-t border-cream-200 py-6 text-center text-xs text-charcoal-700/60">
        © {new Date().getFullYear()} Poodles &amp; Poms — Criadero &amp; Boutique Exclusiva de Caninos
      </footer>
    </main>
  );
}
