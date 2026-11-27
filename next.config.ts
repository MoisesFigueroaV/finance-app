import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Evita que Next tome un lockfile de un directorio superior como raíz
    root: __dirname,
  },
};

export default nextConfig;
