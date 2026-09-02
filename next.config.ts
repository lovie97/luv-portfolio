import type { NextConfig } from "next";

// Optional sub-path deployment for side-by-side previews (see README "Preview build").
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '') || undefined;

const nextConfig: NextConfig = {
  output: 'export',
  distDir: 'dist',
  basePath,
  // A sub-path preview is served from a directory index (/new-version/), so
  // links must carry a trailing slash there or in-page hash links would point
  // at /new-version#section and miss. The root deployment keeps clean URLs.
  trailingSlash: Boolean(basePath),
  // `next dev` does not serve directory indexes from /public. In development only,
  // map the standalone Typewriter app to its index so the route behaves like the
  // deployed site. The key is omitted entirely for builds, which keeps the static
  // export free of custom-route warnings.
  ...(process.env.NODE_ENV === 'development'
    ? {
        async rewrites() {
          return [{ source: '/typewriter', destination: '/typewriter/index.html' }];
        },
      }
    : {}),
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;