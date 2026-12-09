import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["bcrypt"],
  experimental: {
    agentFeedback: true,
  },
};

export default nextConfig;
