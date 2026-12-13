import { SITE_URL } from "@/lib/siteUrl";

export function getCanonicalUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  // Drop query strings and fragments (e.g. Google's ?rwg_token=…) so every
  // variant of a page points to one canonical URL.
  const pathWithoutQuery = normalizedPath.split("?")[0].split("#")[0];

  return `${SITE_URL}${pathWithoutQuery}`;
}
