import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  webpack: (config) => {
    // This project builds on a disk-constrained machine where the large
    // persistent webpack cache triggers ENOSPC failures. Keep it off by
    // default; set NEXT_ENABLE_WEBPACK_CACHE=1 to opt back in when space allows.
    if (process.env.NEXT_ENABLE_WEBPACK_CACHE !== "1") {
      config.cache = false;
    }
    return config;
  },
};

export default withNextIntl(nextConfig);
