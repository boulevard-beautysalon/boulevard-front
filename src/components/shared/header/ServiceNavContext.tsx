"use client";

import { createContext, useContext } from "react";
import type { ServicePageLink } from "@/types/servicePage";
import { stripLocale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";

/** Service landing pages from Sanity, fetched once on the server in HeaderWithNav. */
const ServiceNavContext = createContext<ServicePageLink[]>([]);

export const ServiceNavProvider = ServiceNavContext.Provider;

export function useServicePages(): ServicePageLink[] {
  return useContext(ServiceNavContext);
}

/** Location (geo) landing pages are not treatments, so they stay out of the Services dropdown. */
export function isLocationPage(slug: string): boolean {
  return slug.startsWith("beauty-salon-naer") || slug.startsWith("beauty-salon-near");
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
  const path = stripLocale(pathname).replace(/\/+$/, "");
  return pages.find((page) => `/${page.slug}` === path);
}

/** Columns of the Services mega menu. Pages not listed here land in the last column. */
type GroupKey = keyof Dictionary["serviceGroups"];
/** Grouped by the Danish slug; English pages are matched through `groupKey` (their Danish original). */
const SERVICE_GROUPS: { key: GroupKey; slugs: string[] }[] = [
  { key: "voks", slugs: ["voksbehandling-horsens"] },
  { key: "negle", slugs: ["negle-horsens", "pedicure-horsens"] },
  {
    key: "brynVipper",
    slugs: [
      "lash-lift-horsens",
      "brow-lamination-horsens",
      "bryn-og-vipper-horsens",
    ],
  },
  {
    key: "ansigtKrop",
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
  groupTitles: Dictionary["serviceGroups"],
): { title: string; pages: ServicePageLink[] }[] {
  const used = new Set<string>();
  const groups = SERVICE_GROUPS.map((group) => {
    const groupPages = group.slugs
      .map((slug) => pages.find((p) => (p.groupKey || p.slug) === slug))
      .filter((p): p is ServicePageLink => Boolean(p));
    groupPages.forEach((p) => used.add(p.slug));
    return { title: groupTitles[group.key], pages: groupPages };
  });
  const rest = pages.filter((p) => !used.has(p.slug));
  if (rest.length) groups[groups.length - 1].pages.push(...rest);
  return groups.filter((g) => g.pages.length);
}
