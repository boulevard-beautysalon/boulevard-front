import type { Locale } from "@/i18n/config";

export type LegalPageKey = "privacy" | "cookies" | "terms";

/** Legal pages. The same slug is used in both languages (/privatlivspolitik, /en/privatlivspolitik). */
export const LEGAL_PAGES: {
  key: LegalPageKey;
  slug: string;
  title: Record<Locale, string>;
}[] = [
  { key: "privacy", slug: "privatlivspolitik", title: { da: "Privatlivspolitik", en: "Privacy policy" } },
  { key: "cookies", slug: "cookiepolitik", title: { da: "Cookiepolitik", en: "Cookie policy" } },
  { key: "terms", slug: "handelsbetingelser", title: { da: "Handelsbetingelser", en: "Terms & conditions" } },
];

export const legalPage = (key: LegalPageKey) => LEGAL_PAGES.find((p) => p.key === key)!;
