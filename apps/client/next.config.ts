import type { NextConfig } from "next";
import { serverConfig } from "./server-config";
import { clientConfig } from "./client-config";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.29.139"],
  /* config options here */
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
  output: "standalone",
  redirects() {
    return [
      {
        source: "/",
        destination: "/signin",
        permanent: true,
      },
    ];
  },
  reactStrictMode: false,
  async rewrites() {
    const apiUrl = serverConfig.NEXT_API_URL;
    if (!apiUrl) return [];

    const wsUrl = serverConfig.NEXT_WS_URL;
    if (!wsUrl) return [];

    return [
      {
        source: `${clientConfig.API_PROXY_URL}/:path*`,
        destination: `${apiUrl}/:path*`,
      },
      {
        source: `${clientConfig.WS_PROXY_URL}/:path*`,
        destination: `${wsUrl}/:path*`,
      },
    ];
  },

  /**
   * images.remotePatterns — required before using <Image src="https://...">
   * for any remote URL. Without this, Next.js throws a runtime error.
   * Add an entry here for each external image source as they are confirmed
   * (e.g. S3 bucket for user avatars, Cloudflare R2 for task attachments).
   *
   * Example entry:
   * { protocol: "https", hostname: "**.s3.amazonaws.com" }
   */
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
