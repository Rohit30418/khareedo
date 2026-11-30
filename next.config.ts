import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.dummyjson.com", pathname: "/**" }] },
  // Use the standard App Router caching model for explicit SSR and ISR examples.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
