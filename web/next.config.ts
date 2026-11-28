import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages (khalidm10.github.io serves the repo root).
 * `npm run deploy` builds into ./out and copies it to the repository root.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: {
    // Pages has no image server; media in /public is already web-optimised.
    unoptimized: true,
  },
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
