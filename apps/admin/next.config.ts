import type { NextConfig } from "next";

// El .env.local único de la raíz del monorepo se inyecta desde afuera
// (scripts "dev"/"build"/"start" en package.json, vía dotenv-cli) y no
// acá: con Turbopack, mutar process.env dentro de next.config.ts no
// llega de forma confiable a los workers que sirven los requests.
const nextConfig: NextConfig = {
  transpilePackages: ["@turnofit/shared"],
  devIndicators: false,
};

export default nextConfig;
