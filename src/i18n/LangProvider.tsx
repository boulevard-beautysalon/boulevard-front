"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type Locale, localizePath } from "./config";
import { getDictionary, type Dictionary } from "./dictionary";

const LangContext = createContext<Locale>(DEFAULT_LOCALE);

export function LangProvider({
  lang,
  children,
}: {
  lang: Locale;
  children: React.ReactNode;
}) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** Current site language in client components. */
export function useLang(): Locale {
  return useContext(LangContext);
}

/** Dictionary + path helper for the current language. */
export function useT(): { lang: Locale; t: Dictionary; href: (path: string) => string } {
  const lang = useLang();
  return {
    lang,
    t: getDictionary(lang),
    href: (path: string) => localizePath(path, lang),
  };
}
