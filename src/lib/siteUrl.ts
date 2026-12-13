/**
 * Canonical public origin of the site. Google Search Console, the Google
 * Business Profile and every canonical / schema URL use the www host, so the
 * fallback is www too — never the bare domain or a *.vercel.app host.
 */
export const DEFAULT_SITE_URL = "https://www.boulevardsalon.dk";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
).replace(/\/+$/, "");

/** Stable JSON-LD node ids shared by every schema on the site. */
export const SCHEMA_IDS = {
  website: `${SITE_URL}/#website`,
  organization: `${SITE_URL}/#organization`,
  localBusiness: `${SITE_URL}/#localbusiness`,
} as const;
