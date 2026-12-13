import type { Locale } from "@/i18n/config";

export type LegalPageKey = "about" | "privacy" | "cookies" | "terms";

/** Info pages kept as one Sanity document per language: "Om os" (about) and the legal pages. The same slug is used in both languages (/privatlivspolitik, /en/privatlivspolitik). */
export const LEGAL_PAGES: {
  key: LegalPageKey;
  slug: string;
  title: Record<Locale, string>;
}[] = [
  { key: "about", slug: "om-os", title: { da: "Om os", en: "About us" } },
  { key: "privacy", slug: "privatlivspolitik", title: { da: "Privatlivspolitik", en: "Privacy policy" } },
  { key: "cookies", slug: "cookiepolitik", title: { da: "Cookiepolitik", en: "Cookie policy" } },
  { key: "terms", slug: "handelsbetingelser", title: { da: "Handelsbetingelser", en: "Terms & conditions" } },
];

export const legalPage = (key: LegalPageKey) => LEGAL_PAGES.find((p) => p.key === key)!;
