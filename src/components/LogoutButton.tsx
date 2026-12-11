"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const logout = async () => {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="rounded-full border border-cream-300 bg-white px-4 py-1.5 text-xs font-semibold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600"
    >
      {loading ? "Saliendo…" : "Cerrar sesión"}
    </button>
  );
}
