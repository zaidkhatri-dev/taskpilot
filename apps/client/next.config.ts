import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  rewrites() {
    if (process.env.NODE_ENV !== "production") {
      return [];
    }

    const backendUrl =
      process.env.BACKEND_URL ?? "https://taskpilot-goqb.onrender.com";

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },
  reactStrictMode: false,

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
