"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { handleHomeHashAnchorClick } from "@/utils/homeHashLink";
import {
  findServicePage,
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

export const navMenuList: NavMenuItem[] = [
  { title: "Hjem", slug: "/#hero" },
  { title: "Services", slug: "/services" },
  { title: "Gavekort", slug: "/gavekort" },
  {
    title: "Åbningstider",
    slug: "/#opening-hours",
  },
  { title: "Om os", slug: "/#about" },
];

/** Index of "Services" in `navMenuList`: it gets the dropdown with service pages. */
export const SERVICES_NAV_INDEX = 1;

/**
 * Визначає активний пункт десктоп-меню за pathname і hash (якорі як у `navMenuList` і `id` секцій).
 * `isServicePage` — поточний шлях є сторінкою послуги (/{slug}), тоді активний пункт "Services".
 */
export function getActiveIndex(
  pathname: string,
  hash: string,
  isServicePage = false,
): number {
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

const BORDER_MASK_STYLE = {
  background: "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
  padding: "1px",
  WebkitMask:
    "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  maskComposite: "exclude",
} as const;

export default function NavMenu() {
  const pathname = usePathname();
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

  const linkClass = (active: boolean) =>
    `relative z-10 px-4.5 py-3 rounded-full font-montserrat text-[14px] font-normal leading-[120%] outline-none border border-transparent transition-[color,border,background-color] duration-300 ease-out focus:outline-none focus-visible:border-beige xl:hover:border-beige ${active ? "bg-beige text-black" : "bg-transparent text-beige xl:hover:brightness-125"}`;

  return (
    <nav
      aria-label="Hovedmenu"
      className="hidden lg:flex relative my-2 p-2 rounded-full bg-[linear-gradient(270.67deg,_#F2F2F2_-9.58%,_#C7C7C7_103.45%)_1] backdrop-blur-[10px]"
    >
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={BORDER_MASK_STYLE}
      />

      <ul className="relative z-10 flex items-center xl:gap-3 list-none">
        {navMenuList.map((item, i) => {
          const isActive = activeIndex === i;
          const hasDropdown =
            i === SERVICES_NAV_INDEX && treatmentPages.length > 0;

          if (!hasDropdown) {
            return (
              <li key={item.title} className="flex relative z-20">
                <Link
                  href={item.slug}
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
              className="flex relative z-30"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                href={item.slug}
                aria-current={pathname === item.slug ? "page" : undefined}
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
                onClick={() => setServicesOpen((prev) => !prev)}
                aria-expanded={servicesOpen}
                aria-controls="services-dropdown"
                aria-label="Vis alle behandlinger"
                className="sr-only focus:not-sr-only focus:absolute focus:-right-2 focus:top-1 focus:z-20 focus:rounded-full focus:bg-beige focus:px-2 focus:text-black"
              >
                ▾
              </button>
              {/* Невидимий місток, щоб hover не зникав між пунктом і меню */}
              <div className="absolute left-0 top-full h-4 w-full" />
              <div
                id="services-dropdown"
                className="absolute left-0 top-full mt-4 w-[280px] rounded-[18px] bg-[linear-gradient(90.95deg,rgba(231,231,231,0.92)_52.25%,rgba(255,255,255,0.92)_99.18%)] shadow-[0_12px_32px_rgba(0,0,0,0.25)] backdrop-blur-[10px] transition duration-200 ease-out z-50"
                style={{
                  opacity: servicesOpen ? 1 : 0,
                  transform: servicesOpen
                    ? "translateY(0) scale(1)"
                    : "translateY(-8px) scale(0.98)",
                  pointerEvents: servicesOpen ? "auto" : "none",
                  visibility: servicesOpen ? "visible" : "hidden",
                }}
              >
                <div
                  className="absolute inset-0 rounded-[18px] pointer-events-none"
                  style={BORDER_MASK_STYLE}
                />
                <ul className="relative py-2 max-h-[70vh] overflow-y-auto">
                  <li>
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="block px-5 py-2.5 font-montserrat text-[14px] font-medium text-black transition-colors hover:bg-black/5"
                    >
                      Alle behandlinger
                    </Link>
                  </li>
                  {treatmentPages.map((page) => {
                    const href = `/${page.slug}`;
                    const current = pathname === href;
                    return (
                      <li key={page.slug}>
                        <Link
                          href={href}
                          onClick={() => setServicesOpen(false)}
                          aria-current={current ? "page" : undefined}
                          className={`block px-5 py-2.5 font-montserrat text-[14px] text-black transition-colors hover:bg-black/5 ${current ? "font-semibold" : "font-normal"}`}
                        >
                          {page.navLabel || page.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
