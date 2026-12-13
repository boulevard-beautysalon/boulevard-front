"use client";

import { createContext, useContext } from "react";
import type { ServicePageLink } from "@/types/servicePage";

/** Service landing pages from Sanity, fetched once on the server in HeaderWithNav. */
const ServiceNavContext = createContext<ServicePageLink[]>([]);

export const ServiceNavProvider = ServiceNavContext.Provider;

export function useServicePages(): ServicePageLink[] {
  return useContext(ServiceNavContext);
}

/** Location (geo) landing pages are not treatments, so they stay out of the Services dropdown. */
export function isLocationPage(slug: string): boolean {
  return slug.startsWith("beauty-salon-naer");
}

/** Treatment pages shown under "Services" in the header. */
export function useTreatmentPages(): ServicePageLink[] {
  return useServicePages().filter((page) => !isLocationPage(page.slug));
}

/** The service page that matches the current path, if any. */
export function findServicePage(
  pages: ServicePageLink[],
  pathname: string,
): ServicePageLink | undefined {
  const path = pathname.replace(/\/+$/, "");
  return pages.find((page) => `/${page.slug}` === path);
}

/** Columns of the Services mega menu. Pages not listed here land in the last column. */
const SERVICE_GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Voks", slugs: ["voksbehandling-horsens"] },
  { title: "Negle", slugs: ["negle-horsens", "pedicure-horsens"] },
  {
    title: "Bryn & vipper",
    slugs: [
      "lash-lift-horsens",
      "brow-lamination-horsens",
      "bryn-og-vipper-horsens",
    ],
  },
  {
    title: "Ansigt & krop",
    slugs: [
      "ansigtsbehandling-horsens",
      "hydrafacial-horsens",
      "peeling-horsens",
      "microneedling-horsens",
      "mesoterapi-horsens",
      "kropsbehandling-horsens",
    ],
  },
];

export function groupServicePages(
  pages: ServicePageLink[],
): { title: string; pages: ServicePageLink[] }[] {
  const used = new Set<string>();
  const groups = SERVICE_GROUPS.map((group) => {
    const groupPages = group.slugs
      .map((slug) => pages.find((p) => p.slug === slug))
      .filter((p): p is ServicePageLink => Boolean(p));
    groupPages.forEach((p) => used.add(p.slug));
    return { title: group.title, pages: groupPages };
  });
  const rest = pages.filter((p) => !used.has(p.slug));
  if (rest.length) groups[groups.length - 1].pages.push(...rest);
  return groups.filter((g) => g.pages.length);
}
