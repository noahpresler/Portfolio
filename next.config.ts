import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentUpgrade: "security",
  },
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
  async rewrites() {
    return [
      {
        source: "/christmasinjune",
        destination: "https://christmas-in-june.vercel.app/christmasinjune/index.html",
      },
      {
        source: "/christmasinjune/:path*",
        destination: "https://christmas-in-june.vercel.app/christmasinjune/:path*",
      },
    ];
  },
};

export default nextConfig;
