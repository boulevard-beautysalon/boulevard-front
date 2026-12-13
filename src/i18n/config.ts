/** Site languages. Danish is the default and lives at "/", English at "/en". */
export const LOCALES = ["da", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "da";

export function hasLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function toLocale(value: string | undefined | null): Locale {
  return hasLocale(value) ? value : DEFAULT_LOCALE;
}

/** Prefix an internal path for the given language ("/services" -> "/en/services"). */
export function localizePath(path: string, lang: Locale): string {
  if (!path.startsWith("/") || /^\/\//.test(path)) return path; // external / protocol-relative
  const clean = stripLocale(path);
  if (lang === DEFAULT_LOCALE) return clean;
  return clean === "/" ? "/en" : `/en${clean.startsWith("/#") ? clean.slice(1) : clean}`;
}

/** Remove a leading "/en" or "/da" from a path. */
export function stripLocale(path: string): string {
  const match = path.match(/^\/(en|da)(?=\/|$|#|\?)/);
  if (!match) return path;
  const rest = path.slice(match[0].length);
  return rest === "" ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
}

/** Language of a pathname as the browser sees it (no "/da" prefix in public URLs). */
export function localeFromPathname(pathname: string | null | undefined): Locale {
  return pathname && /^\/en(\/|$)/.test(pathname) ? "en" : DEFAULT_LOCALE;
}

export const HTML_LANG: Record<Locale, string> = { da: "da", en: "en" };
export const OG_LOCALE: Record<Locale, string> = { da: "da_DK", en: "en_GB" };
