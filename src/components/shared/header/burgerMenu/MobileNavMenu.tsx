"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dispatch, SetStateAction, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navMenuList, SERVICES_NAV_INDEX } from "../NavMenu";
import { groupServicePages, useTreatmentPages } from "../ServiceNavContext";
import { handleHomeHashAnchorClick } from "@/utils/homeHashLink";

interface MobileNavMenuProps {
  setIsOpenBurgerMenu: Dispatch<SetStateAction<boolean>>;
}

const LINK_CLASS =
  "block py-[18px] text-[16px] font-light leading-[120%] uppercase hover:opacity-80 transition-opacity";
const DIVIDER = (
  <div className="h-[1.5px] bg-[linear-gradient(90deg,_#906059_23.92%,_#15100D_99.51%)]" />
);

export default function MobileNavMenu({
  setIsOpenBurgerMenu,
}: MobileNavMenuProps) {
  const pathname = usePathname();
  const treatmentPages = useTreatmentPages();
  const isOnServicePage = treatmentPages.some(
    (page) => pathname === `/${page.slug}`,
  );
  const [servicesOpen, setServicesOpen] = useState(isOnServicePage);

  const closeBurger = () => setIsOpenBurgerMenu(false);

  return (
    <nav aria-label="Mobile menu">
      <ul className="flex flex-col gap-2">
        {navMenuList.map((item, i) =>
          i === SERVICES_NAV_INDEX && treatmentPages.length > 0 ? (
            <li key={item.title}>
              <div className="flex items-center justify-between gap-4">
                <Link
                  href={item.slug}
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
                  aria-label="Vis alle behandlinger"
                  className="p-3 text-[16px] leading-none hover:opacity-80 transition-opacity"
                >
                  <span
                    aria-hidden
                    className={`inline-block transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
                  >
                    ▾
                  </span>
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
                    <div className="flex flex-col gap-5 pl-4 pb-5">
                      {groupServicePages(treatmentPages).map((group) => (
                        <div key={group.title}>
                          <p className="mb-2 text-[11px] uppercase tracking-[0.08em] text-brown">
                            {group.title}
                          </p>
                          <ul className="flex flex-col gap-3">
                            {group.pages.map((page) => {
                              const href = `/${page.slug}`;
                              return (
                                <li key={page.slug}>
                                  <Link
                                    href={href}
                                    onClick={closeBurger}
                                    aria-current={
                                      pathname === href ? "page" : undefined
                                    }
                                    className={`block text-[14px] leading-[120%] hover:opacity-80 transition-opacity ${pathname === href ? "font-medium" : "font-light"}`}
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
                href={item.slug}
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
          <Link href="/blog" onClick={closeBurger} className={LINK_CLASS}>
            Blog
          </Link>
          {DIVIDER}
        </li>
      </ul>
    </nav>
  );
}
