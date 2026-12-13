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
