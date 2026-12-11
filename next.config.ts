import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Compatible con Cloudflare Pages (sin optimización de imágenes en servidor externo)
  images: { unoptimized: true },
};

export default nextConfig;
