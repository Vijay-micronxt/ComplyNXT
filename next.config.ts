import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is static and all data is fetched in the browser, so the build is plain files in out/.
  // Any static host serves it (AWS Amplify, S3 + CloudFront, nginx). trailingSlash makes each route a
  // folder with index.html, which static hosts serve without rewrite rules.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
