import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const localLanOrigins = [
  "localhost:3000",
  "192.168.*.*:3000",
  "192.168.*.*",
  "10.*.*.*:3000",
  "10.*.*.*",
  "172.16.*.*:3000",
  "172.16.*.*",
];

const nextConfig: NextConfig = {
  allowedDevOrigins: localLanOrigins,
  experimental: {
    serverActions: {
      allowedOrigins: localLanOrigins,
    },
  },
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
