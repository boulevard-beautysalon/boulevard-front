"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LOCALES, localizePath, stripLocale, type Locale } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";

/**
 * DA / EN switch. Pages whose URL differs between languages (service pages, articles)
 * publish their counterpart in <link rel="alternate" hreflang>; we read it from the head,
 * otherwise we switch to the same path in the other language.
 */
function readAlternates(): Partial<Record<Locale, string>> {
  const out: Partial<Record<Locale, string>> = {};
  document
    .querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
    .forEach((link) => {
      const lang = link.hreflang.toLowerCase().startsWith("en")
        ? "en"
        : link.hreflang.toLowerCase().startsWith("da")
          ? "da"
          : null;
      if (!lang) return;
      try {
        const url = new URL(link.href);
        out[lang] = url.pathname;
      } catch {
        /* ignore */
      }
    });
  return out;
}

export default function LanguageSwitcher({
  className = "",
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const { lang, t } = useT();
  const pathname = usePathname() || "/";
  const [alternates, setAlternates] = useState<Partial<Record<Locale, string>>>({});

  useEffect(() => {
    // Head links are replaced on client navigation; read them after paint.
    const id = requestAnimationFrame(() => setAlternates(readAlternates()));
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const base = stripLocale(pathname);

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={`flex items-center gap-1 text-[12px] lg:text-[13px] uppercase tracking-[0.06em] ${className}`}
    >
      {LOCALES.map((code) => {
        const active = code === lang;
        const href = alternates[code] || localizePath(base, code);
        return (
          <Link
            key={code}
            href={href}
            hrefLang={code}
            lang={code}
            onClick={onNavigate}
            aria-current={active ? "true" : undefined}
            className={`px-1.5 py-1.5 leading-none border-b transition-colors ${active ? "border-current text-black" : "border-transparent text-black/45 hover:text-black"}`}
          >
            {code}
          </Link>
        );
      })}
    </div>
  );
}
