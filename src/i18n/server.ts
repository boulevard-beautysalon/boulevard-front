import "server-only";
import { lang as rootLang } from "next/root-params";
import { toLocale, type Locale } from "./config";
import { getDictionary } from "./dictionary";

/** Current language in Server Components (from the [lang] root segment). */
export async function getLang(): Promise<Locale> {
  return toLocale(await rootLang());
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: getDictionary(lang) };
}
