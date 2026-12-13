/**
 * Which treatment page (servicePage slug) each service card belongs to.
 * Service cards on the home page and on /services link to these pages.
 * Treatment pages exist in Danish; English visitors are sent to the same page
 * until English versions are published (as in the Services menu).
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

/** Public path of the treatment page for a service card, or null if none. */
export function servicePagePath(serviceSlug: string | undefined | null): string | null {
  if (!serviceSlug) return null;
  // English service cards use the Danish slug + "-en" (Katya's has its own English slug).
  const base = serviceSlug === "brow-and-lash-artist-katya-en" ? "bryn-og-vippetekniker-katya" : serviceSlug.replace(/-en$/, "");
  const page = SERVICE_TO_PAGE[base];
  return page ? `/${page}` : null;
}
