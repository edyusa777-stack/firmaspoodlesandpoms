import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import LogoutButton from "@/components/LogoutButton";
import { isAdminLoggedIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

const navCls =
  "rounded-full px-4 py-2 text-xs font-bold text-charcoal-800 transition hover:bg-cream-200 hover:text-gold-600 sm:text-sm";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await isAdminLoggedIn())) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <header className="no-print sticky top-0 z-30 border-b border-cream-300 bg-cream-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/admin" aria-label="Poodles & Poms — panel">
            <Logo />
          </Link>
          <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Link href="/admin" className={navCls}>Dashboard</Link>
            <Link href="/admin/nuevo" className={navCls}>＋ Nuevo documento</Link>
            <Link href="/admin/plantillas" className={navCls}>Plantillas</Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
