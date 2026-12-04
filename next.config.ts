import type { NextConfig } from "next";

/**
 * The site is exported as plain static files (`out/`), so it can be hosted on
 * Vercel, GitHub Pages or any static host with no server.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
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
