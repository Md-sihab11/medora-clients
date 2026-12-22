import type { NextConfig } from "next";

const API_URL = process.env.MEDORA_API_BASE_URL ?? process.env.API_URL ?? "http://localhost:5000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Proxy every API call through the Next.js server so the browser always
  // talks same-origin. This keeps the auth cookie first-party and satisfies
  // the backend's request-origin check with zero CORS configuration.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
