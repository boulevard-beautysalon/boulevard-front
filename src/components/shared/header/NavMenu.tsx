"use client";
import WaxBead from "@/components/shared/decor/WaxBead";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { handleHomeHashAnchorClick } from "@/utils/homeHashLink";
import { useT } from "@/i18n/LangProvider";
import { stripLocale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import {
  findServicePage,
  groupServicePages,
  useServicePages,
  useTreatmentPages,
} from "./ServiceNavContext";

/**
 * Next.js інколи змінює hash без події hashchange. Додатково слухаємо popstate
 * і після кліку по посиланню з # перечитуємо hash у наступному кадрі.
 */
function subscribeToHash(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const notify = () => onStoreChange();
  const notifyAfterNav = () =>
    requestAnimationFrame(() => {
      onStoreChange();
    });
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  const onClickCapture = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.("a");
    const href = a?.getAttribute("href");
    if (!href?.includes("#")) return;
    notifyAfterNav();
  };
  document.addEventListener("click", onClickCapture, true);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
    document.removeEventListener("click", onClickCapture, true);
  };
}

function getHashSnapshot() {
  return typeof window !== "undefined" ? window.location.hash : "";
}

export type NavMenuItem = {
  title: string;
  slug: string;
};

/** Main menu items; `slug` is the Danish (un-prefixed) path, localize it with `href()`. */
export function getNavMenuList(t: Dictionary): NavMenuItem[] {
  return [
    { title: t.nav.home, slug: "/#hero" },
    { title: t.nav.services, slug: "/services" },
    { title: t.nav.giftCard, slug: "/gavekort" },
    { title: t.nav.openingHours, slug: "/#opening-hours" },
    { title: t.nav.about, slug: "/#about" },
  ];
}

/** Index of "Services" in `navMenuList`: it gets the dropdown with service pages. */
export const SERVICES_NAV_INDEX = 1;

/**
 * Визначає активний пункт десктоп-меню за pathname і hash (якорі як у `navMenuList` і `id` секцій).
 * `isServicePage` — поточний шлях є сторінкою послуги (/{slug}), тоді активний пункт "Services".
 */
export function getActiveIndex(
  rawPathname: string,
  hash: string,
  isServicePage = false,
): number {
  const pathname = stripLocale(rawPathname);
  if (
    isServicePage ||
    pathname === "/services" ||
    pathname.startsWith("/services/")
  ) {
    return SERVICES_NAV_INDEX;
  }
  if (pathname === "/gavekort" || pathname.startsWith("/gavekort/")) {
    return 2;
  }
  if (pathname === "/" || pathname === "") {
    if (hash === "__PENDING_HASH__") return -1;
    const h = hash && !hash.startsWith("#") ? `#${hash}` : hash;
    if (h === "#opening-hours") return 3;
    if (h === "#about") return 4;
    return 0;
  }
  return -1;
}


export default function NavMenu() {
  const pathname = usePathname();
  const { t, href } = useT();
  const navMenuList = getNavMenuList(t);
  const servicePages = useServicePages();
  const treatmentPages = useTreatmentPages();
  const [isHashReady, setIsHashReady] = useState(false);
  const urlHash = useSyncExternalStore(
    subscribeToHash,
    getHashSnapshot,
    () => "",
  );
  useEffect(() => {
    setIsHashReady(true);
  }, []);
  const activeIndex = getActiveIndex(
    pathname,
    isHashReady ? urlHash : "__PENDING_HASH__",
    Boolean(findServicePage(servicePages, pathname)),
  );
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLLIElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  /** Left offset of the mega menu relative to the <ul>, clamped to stay on screen. */
  const [panel, setPanel] = useState({ left: 0, width: 860 });

  const openServices = () => {
    const list = listRef.current;
    if (list) {
      const vw = document.documentElement.clientWidth;
      const gutter = 24;
      const width = Math.min(860, vw - gutter * 2);
      const rect = list.getBoundingClientRect();
      const centered = rect.left + rect.width / 2 - width / 2;
      const viewportLeft = Math.max(
        gutter,
        Math.min(centered, vw - gutter - width),
      );
      setPanel({ left: viewportLeft - rect.left, width });
    }
    setServicesOpen(true);
  };

  const prevPathname = useRef(pathname);
  useEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    queueMicrotask(() => setServicesOpen(false));
  }, [pathname]);

  useEffect(() => {
    if (!servicesOpen) return;
    const close = () => setServicesOpen(false);
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onMouseDown = (e: MouseEvent) => {
      if (servicesRef.current?.contains(e.target as Node)) return;
      close();
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [servicesOpen]);

  /* Plain text links in the continuous header bar; the active one gets a taupe underline. */
  const linkClass = (active: boolean) =>
    `relative z-10 px-2 xl:px-3 py-3 whitespace-nowrap font-montserrat text-[13px] xl:text-[14px] font-normal uppercase tracking-[0.06em] leading-[120%] outline-none transition-colors duration-300 ease-out focus-visible:text-white after:absolute after:left-2 after:right-2 xl:after:left-3 xl:after:right-3 after:bottom-1 after:h-px after:bg-silver after:origin-left after:transition-transform after:duration-300 ${active ? "text-white after:scale-x-100" : "text-white/70 xl:hover:text-white after:scale-x-0 xl:hover:after:scale-x-100"}`;

  return (
    <nav
      aria-label={t.nav.mainMenu}
      className="hidden lg:flex relative"
    >

      <ul
        ref={listRef}
        className="relative z-10 flex items-center xl:gap-1 2xl:gap-3 list-none"
      >
        {navMenuList.map((item, i) => {
          const isActive = activeIndex === i;
          const hasDropdown =
            i === SERVICES_NAV_INDEX && treatmentPages.length > 0;

          if (!hasDropdown) {
            return (
              <li key={item.title} className="flex relative z-20">
                <Link
                  href={href(item.slug)}
                  onClick={(e) => handleHomeHashAnchorClick(e, pathname)}
                  aria-current={isActive ? "page" : undefined}
                  className={linkClass(isActive)}
                >
                  {item.title}
                </Link>
              </li>
            );
          }

          return (
            <li
              key={item.title}
              ref={servicesRef}
              className="flex static z-30"
              onMouseEnter={openServices}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                href={href(item.slug)}
                aria-current={pathname === href(item.slug) ? "page" : undefined}
                className={`${linkClass(isActive)} flex items-center gap-1.5`}
              >
                {item.title}
                <span
                  aria-hidden
                  className={`inline-block text-[10px] transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </Link>
              <button
                type="button"
                onClick={() =>
                  servicesOpen ? setServicesOpen(false) : openServices()
                }
                aria-expanded={servicesOpen}
                aria-controls="services-dropdown"
                aria-label={t.nav.showAllTreatments}
                className="sr-only focus:not-sr-only focus:absolute focus:-right-2 focus:top-1 focus:z-20 focus:rounded-full focus:bg-beige focus:px-2 focus:text-black"
              >
                ▾
              </button>
              {/* Mega menu: positioned on open (openServices) so it never leaves the viewport; pt-4 keeps hover alive across the gap */}
              <div
                id="services-dropdown"
                className="absolute top-full z-50 pt-4 transition duration-200 ease-out"
                style={{
                  left: panel.left,
                  width: panel.width,
                  opacity: servicesOpen ? 1 : 0,
                  transform: servicesOpen
                    ? "translateY(0)"
                    : "translateY(-8px)",
                  pointerEvents: servicesOpen ? "auto" : "none",
                  visibility: servicesOpen ? "visible" : "hidden",
                }}
              >
                <div className="relative overflow-hidden rounded-[24px] border border-white/80 bg-[#f8f7f4]/92 text-[#1d1a18] backdrop-blur-xl backdrop-saturate-150 shadow-[0_24px_60px_rgba(29,26,24,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] p-8">
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#ffffff,transparent)]" />
                  <div className="grid grid-cols-4 gap-8">
                    {groupServicePages(treatmentPages, t.serviceGroups).map((group) => (
                      <div key={group.title}>
                        <p className="mb-4 pb-3 flex items-center gap-2.5 border-b border-[#1d1a18]/12 font-evolenta text-[16px] uppercase tracking-[0.04em] leading-[120%]">
                          <WaxBead className="size-4" />
                          <span className="text-[#1d1a18]">{group.title}</span>
                        </p>
                        <ul className="flex flex-col gap-1">
                          {group.pages.map((page) => {
                            const pageHref = page.path ?? href(`/${page.slug}`);
                            const current = pathname === pageHref;
                            return (
                              <li key={page.slug}>
                                <Link
                                  href={pageHref}
                                  onClick={() => setServicesOpen(false)}
                                  aria-current={current ? "page" : undefined}
                                  className={`group/item flex items-center justify-between gap-2 rounded-[10px] -mx-3 px-3 py-2 font-montserrat text-[14px] leading-[130%] text-[#1d1a18]/80 transition-colors hover:bg-[#1d1a18]/[0.06] hover:text-[#1d1a18] ${current ? "bg-[#1d1a18]/[0.07] font-semibold text-[#1d1a18]" : "font-light"}`}
                                >
                                  {page.navLabel || page.title}
                                  <span
                                    aria-hidden
                                    className="opacity-0 -translate-x-1 transition duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0"
                                  >
                                    →
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 pt-5 border-t border-[#1d1a18]/12 flex items-center justify-between gap-4">
                    <p className="text-[13px] text-[#1d1a18]/55">
                      {t.nav.salonLine}
                    </p>
                    <Link
                      href={href("/services")}
                      onClick={() => setServicesOpen(false)}
                      className="glass-shimmer rounded-full bg-[#1d1a18] border border-[#1d1a18] px-6 py-3 text-[12px] uppercase tracking-[0.06em] text-white transition-colors hover:bg-[#3a3430]"
                    >
                      {t.nav.allTreatments}
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
