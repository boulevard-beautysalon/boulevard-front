import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // URLs from the old site that Google still has (Search Console, Dec 2026).
  // Each goes to the page that now covers it, so links and rankings carry over.
  async redirects() {
    return [
      { source: "/about", destination: "/om-os", permanent: true },
      { source: "/contact", destination: "/om-os", permanent: true },
      { source: "/booking-manicure", destination: "/negle-horsens", permanent: true },
      { source: "/booking-bodycare", destination: "/voksbehandling-horsens", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Photos keep their name when replaced, so browsers re-check them once a day.
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        // Resized copies have a content hash in the name (scripts/optimize-images.mjs).
        source: "/images/_opt/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // Service worker must never be cached, so app updates reach phones quickly.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
  images: {
    // Resize images on the Sanity CDN instead of Vercel's /_next/image
    // optimiser, so they never count against the Hobby image-optimisation
    // quota (1,000 source images → the client gets billed). See the loader.
    loader: "custom",
    loaderFile: "./src/lib/sanityImageLoader.ts",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/**",
      },
      /** Google профільні фото (lh3, lh4, …) — один wildcard замість переліку субдоменів */
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
