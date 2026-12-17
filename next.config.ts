import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mssql"],
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
