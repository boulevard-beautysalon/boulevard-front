import type { MetadataRoute } from "next";

/** Lets visitors install the site as an app ("Add to Home Screen"). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Boulevard Beauty Salon Horsens",
    short_name: "Boulevard",
    description:
      "Skønhedssalon i Horsens: voks, ansigtsbehandlinger, bryn og vipper, manicure og pedicure. Book tid online.",
    lang: "da",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8f7f4",
    theme_color: "#1d1a18",
    categories: ["beauty", "lifestyle", "health"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Services", short_name: "Services", url: "/services" },
      { name: "Blog", url: "/blog" },
      { name: "English", url: "/en" },
    ],
  };
}
