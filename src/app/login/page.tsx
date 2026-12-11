"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "Contraseña incorrecta");
    } catch {
      setError("Error de red. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-cream-50 lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-charcoal-950 via-charcoal-900 to-charcoal-800 p-12 text-cream-50 lg:flex">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
          🐾 Poodles &amp; Poms
        </div>

        <div className="my-auto max-w-lg">
          <p className="font-display text-4xl font-semibold leading-tight text-cream-50">
            "Cada firma cuenta una historia." 🐾
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cream-100/75">
            Gestión documental, actas de visita y contratos de reserva con respaldo digital para cada ejemplar.
          </p>
        </div>

        <div className="border-t border-cream-100/15 pt-5 text-sm text-cream-100/80">
          Poodles &amp; Poms — <span className="font-semibold text-gold-300">Criados con amor</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-3xl border border-cream-300 bg-white p-8 shadow-[0_24px_70px_rgba(29,26,23,0.10)] sm:p-10">
          <div className="flex justify-center"><Logo size="lg" /></div>
          <h1 className="mt-6 text-center font-display text-2xl font-semibold text-charcoal-900">
            Acceso administrador
          </h1>
          <p className="mt-2 text-center text-sm text-charcoal-700/70">
            Ingresa la contraseña del panel para gestionar documentos y plantillas.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-charcoal-700/70">
                Contraseña
              </span>
              <input
                type="password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-cream-300 bg-cream-50/60 px-4 py-3 text-sm text-charcoal-900 outline-none transition placeholder:text-charcoal-700/40 focus:border-gold-500 focus:bg-white focus:ring-2 focus:ring-gold-300/40"
              />
            </label>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full rounded-full bg-charcoal-900 px-6 py-3.5 text-sm font-bold text-gold-300 shadow transition hover:bg-charcoal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Verificando…" : "Entrar al panel →"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-charcoal-700/50">
            Área restringida. El acceso queda registrado.
          </p>
        </div>
      </div>
    </main>
  );
}
