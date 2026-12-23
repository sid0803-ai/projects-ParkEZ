import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only used as a local-dev fallback when MONGODB_URI is not set; never bundle it.
  serverExternalPackages: ["mongodb-memory-server"],
  // Keep the dev-only Next.js badge away from the mobile tab bar and pinned action bars.
  devIndicators: { position: "top-right" },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
