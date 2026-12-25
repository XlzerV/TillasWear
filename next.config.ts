import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    remotePatterns: [
      { protocol: "https", hostname: "tillaswearstore.vercel.app" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    serverActions: { bodySizeLimit: "10mb" },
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
