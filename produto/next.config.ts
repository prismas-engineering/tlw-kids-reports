import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App autenticado e dinâmico: sem Cache Components, cada página lê o banco na hora.
  devIndicators: false,
  output: "standalone",
  serverExternalPackages: ["playwright-core"],
};

export default nextConfig;
