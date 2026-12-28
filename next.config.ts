import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is prerendered and all data is fetched in the browser. AWS Amplify hosts it with its
  // Next.js support (platform WEB_COMPUTE, artifacts in .next), as AWS asks for Next.js 14 and later.
  // trailingSlash keeps the OAuth callback at /auth/callback/ (the address registered on the site).
  trailingSlash: true,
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
