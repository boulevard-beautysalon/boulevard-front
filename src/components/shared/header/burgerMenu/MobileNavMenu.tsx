"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dispatch, SetStateAction, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getNavMenuList, SERVICES_NAV_INDEX } from "../NavMenu";
import { useT } from "@/i18n/LangProvider";
import LanguageSwitcher from "../LanguageSwitcher";
import { groupServicePages, useTreatmentPages } from "../ServiceNavContext";
import { handleHomeHashAnchorClick } from "@/utils/homeHashLink";

interface MobileNavMenuProps {
  setIsOpenBurgerMenu: Dispatch<SetStateAction<boolean>>;
}

const LINK_CLASS =
  "block py-3 font-evolenta text-[18px] min-[400px]:text-[20px] sm:text-[24px] whitespace-nowrap font-normal leading-[110%] uppercase tracking-[0.02em] active:opacity-60 transition-opacity";
const DIVIDER = (
  <div className="h-px bg-[linear-gradient(90deg,_#c9c6c2_0%,_#b3a89d_45%,_transparent_100%)]" />
);

export default function MobileNavMenu({
  setIsOpenBurgerMenu,
}: MobileNavMenuProps) {
  const pathname = usePathname();
  const { t, href } = useT();
  const navMenuList = getNavMenuList(t);
  const treatmentPages = useTreatmentPages();
  const isOnServicePage = treatmentPages.some(
    (page) => pathname === (page.path ?? href(`/${page.slug}`)),
  );
  const [servicesOpen, setServicesOpen] = useState(isOnServicePage);

  const closeBurger = () => setIsOpenBurgerMenu(false);

  return (
    <nav aria-label={t.nav.mobileMenu}>
      <ul className="flex flex-col">
        {navMenuList.map((item, i) =>
          i === SERVICES_NAV_INDEX && treatmentPages.length > 0 ? (
            <li key={item.title}>
              <div className="flex items-center justify-between gap-4">
                <Link
                  href={href(item.slug)}
                  onClick={closeBurger}
                  className={`${LINK_CLASS} flex-1`}
                >
                  {item.title}
                </Link>
                <button
                  type="button"
                  onClick={() => setServicesOpen((prev) => !prev)}
                  aria-expanded={servicesOpen}
                  aria-controls="mobile-services-list"
                  aria-label={t.nav.showAllTreatments}
                  className="flex size-11 items-center justify-center rounded-full border border-black/10 bg-white/70 transition-colors active:bg-white"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className={`size-4 transition-transform duration-300 ${servicesOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  >
                    <path d="M3 6l5 5 5-5" />
                  </svg>
                </button>
              </div>
              <AnimatePresence initial={false}>
                {servicesOpen && (
                  <motion.div
                    id="mobile-services-list"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                      transition: {
                        height: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] },
                        opacity: { duration: 0.2, delay: 0.05 },
                      },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: {
                        height: { duration: 0.2, ease: [0.42, 0, 1, 1] },
                        opacity: { duration: 0.15 },
                      },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="mb-4 flex flex-col gap-5 rounded-[16px] border border-black/5 bg-white/60 p-4">
                      {groupServicePages(treatmentPages, t.serviceGroups).map((group) => (
                        <div key={group.title}>
                          <p className="mb-2 text-[11px] uppercase tracking-[0.08em] text-brown">
                            {group.title}
                          </p>
                          <ul className="flex flex-col gap-3">
                            {group.pages.map((page) => {
                              const pageHref = page.path ?? href(`/${page.slug}`);
                              return (
                                <li key={page.slug}>
                                  <Link
                                    href={pageHref}
                                    onClick={closeBurger}
                                    aria-current={
                                      pathname === pageHref ? "page" : undefined
                                    }
                                    className={`block py-1.5 text-[15px] leading-[125%] active:opacity-60 transition-opacity ${pathname === pageHref ? "font-medium" : "font-light"}`}
                                  >
                                    {page.navLabel || page.title}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {DIVIDER}
            </li>
          ) : (
            <li key={item.title}>
              <Link
                href={href(item.slug)}
                onClick={(e) => {
                  closeBurger();
                  handleHomeHashAnchorClick(e, pathname);
                }}
                className={LINK_CLASS}
              >
                {item.title}
              </Link>
              {DIVIDER}
            </li>
          ),
        )}
        <li>
          <Link href={href("/blog")} onClick={closeBurger} className={LINK_CLASS}>
            {t.nav.blog}
          </Link>
          {DIVIDER}
        </li>
        <li className="pt-5">
          <LanguageSwitcher
            onNavigate={closeBurger}
            className="w-fit [&_a:not([aria-current])]:!text-black/50 [&_a[aria-current]]:!text-black"
          />
        </li>
      </ul>
    </nav>
  );
}
