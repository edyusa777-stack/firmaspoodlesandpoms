import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Poodles & Poms · Gestión Documental y Firma Electrónica",
  description:
    "Plataforma privada de Poodles & Poms (criadero y boutique exclusiva de caninos) para documentos de visita y contratos de separación con firma electrónica.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-cream-50 font-sans text-charcoal-900 antialiased">{children}</body>
    </html>
  );
}
