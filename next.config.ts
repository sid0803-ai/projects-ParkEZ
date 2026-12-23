import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only used as a local-dev fallback when MONGODB_URI is not set; never bundle it.
  serverExternalPackages: ["mongodb-memory-server"],
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
