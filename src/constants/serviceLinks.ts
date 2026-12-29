import { localizePath, type Locale } from "@/i18n/config";

/**
 * Which treatment page (Danish servicePage slug) each service card belongs to.
 * Service cards on the home page and on /services link to these pages.
 * English service docs use the Danish slug + "-en".
 */
export const SERVICE_TO_PAGE: Record<string, string> = {
  "full-body-waxing": "voksbehandling-horsens",
  "manicure-pedicure-ionela": "negle-horsens",
  "manicure-anna": "negle-horsens",
  "bryn-og-vippetekniker-katya": "bryn-og-vipper-horsens",
  "facial-treatments": "ansigtsbehandling-horsens",
  hydrofacial: "hydrafacial-horsens",
  "chemical-peelings": "peeling-horsens",
  "anti-aging-peelings": "peeling-horsens",
  microneedling: "microneedling-horsens",
  mesotherapy: "mesoterapi-horsens",
  "body-slimming": "kropsbehandling-horsens",
  pressotherapy: "kropsbehandling-horsens",
};

/** English servicePage slug for each Danish one (EN docs in Sanity, translationOf -> DA). */
export const SERVICE_PAGE_EN_SLUG: Record<string, string> = {
  "voksbehandling-horsens": "waxing-horsens",
  "negle-horsens": "nails-manicure-horsens",
  "pedicure-horsens": "pedicure-in-horsens",
  "lash-lift-horsens": "lash-lift-in-horsens",
  "brow-lamination-horsens": "brow-lamination-in-horsens",
  "bryn-og-vipper-horsens": "brows-and-lashes-horsens",
  "ansigtsbehandling-horsens": "facial-treatment-horsens",
  "hydrafacial-horsens": "hydrafacial-in-horsens",
  "peeling-horsens": "chemical-peel-horsens",
  "microneedling-horsens": "microneedling-in-horsens",
  "mesoterapi-horsens": "mesotherapy-horsens",
  "kropsbehandling-horsens": "body-treatment-horsens",
  "beauty-salon-naer-skanderborg-hedensted-odder-vejle":
    "beauty-salon-near-skanderborg-hedensted-odder-vejle",
};

/** Public path of the treatment page for a service card, or null if none. */
export function servicePagePath(
  serviceSlug: string | undefined | null,
  lang: Locale = "da",
): string | null {
  if (!serviceSlug) return null;
  const page = SERVICE_TO_PAGE[serviceSlug.replace(/-en$/, "")];
  if (!page) return null;
  if (lang === "en") {
    const enSlug = SERVICE_PAGE_EN_SLUG[page];
    return enSlug ? localizePath(`/${enSlug}`, "en") : `/${page}`;
  }
  return `/${page}`;
}
