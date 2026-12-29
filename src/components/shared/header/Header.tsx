"use client";

import { useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import NavMenu from "./NavMenu";
import Button from "../buttons/Button";
import BurgerMenu from "./burgerMenu/BurgerMenu";
import Link from "next/link";
import LazyContactFormModal from "../contactFormModal/LazyContactFormModal";
import { usePathname } from "next/navigation";
import type { ServicePageLink } from "@/types/servicePage";
import { ServiceNavProvider, findServicePage } from "./ServiceNavContext";
import LanguageSwitcher from "./LanguageSwitcher";
import HeaderSearch from "../search/HeaderSearch";
import { useT } from "@/i18n/LangProvider";

interface HeaderProps {
  servicePages?: ServicePageLink[];
}

export default function Header({ servicePages = [] }: HeaderProps) {
  const pathname = usePathname();
  const { t, href } = useT();
  // On a service page the header button books that service directly; elsewhere it opens the Services hub.
  const currentServicePage = findServicePage(servicePages, pathname);
  const bookingHref = currentServicePage?.bookingUrl || href("/services");
  const isExternalBooking = /^https?:\/\//i.test(bookingHref);
  const [isOpenBurgerMenu, setIsOpenBurgerMenu] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrollPosition(latest);
  });

  return (
    <ServiceNavProvider value={servicePages}>
      <header className="fixed z-50 left-0 right-0 top-0">
        {/* One continuous frosted-glass bar across the full width */}
        <div
          className={`absolute inset-0 -z-10 border-b border-white/10 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow] duration-300 ease-in-out ${
            scrollPosition > 20 ? "bg-[#1d1a18]/92 shadow-[0_6px_30px_rgba(0,0,0,0.25)]" : "bg-[#1d1a18]/80"
          }`}
          aria-hidden
        />
        <div className="relative z-10 mx-auto flex h-[72px] lg:h-[84px] max-w-[1800px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-10 2xl:px-14">
          <Link
            href={href("/#hero")}
            className="relative z-50 shrink-0 px-2.5 sm:px-3 py-1.5 outline-none font-evolenta text-[18px] min-[400px]:text-[20px] lg:text-[28px] leading-none font-normal uppercase tracking-[0.06em]"
          >
            {/* corner brackets like the BOULEVARD sign on the salon mirror */}
            <span aria-hidden className="absolute left-0 top-0 size-2.5 border-l border-t border-silver/70" />
            <span aria-hidden className="absolute right-0 bottom-0 size-2.5 border-r border-b border-silver/70" />
            <span className="text-metal">Boulevard</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <div className="relative z-50 flex items-center gap-2 sm:gap-3 lg:gap-4 xl:gap-5 2xl:gap-10">
              <NavMenu />
              <LanguageSwitcher className="hidden lg:flex" />
              <HeaderSearch className="size-9 sm:size-10 lg:size-11" />
              <Button
                href={bookingHref}
                linkType={isExternalBooking ? "external" : "internal"}
                variant="brown"
                className="w-[92px] min-[400px]:w-[112px] sm:w-[119px] h-9 sm:h-10 lg:w-[150px] 2xl:w-[180px] lg:h-11 shrink-0 rounded-none text-[11px] sm:text-[12px] lg:text-[14px]"
                onClick={() => setIsOpenBurgerMenu(false)}
              >
                {t.nav.book}
              </Button>
            </div>
            <BurgerMenu
              isOpenBurgerMenu={isOpenBurgerMenu}
              setIsOpenBurgerMenu={setIsOpenBurgerMenu}
              onContactClick={() => setIsContactModalOpen(true)}
            />
          </div>
        </div>
        <LazyContactFormModal
          isModalShown={isContactModalOpen}
          setIsModalShown={setIsContactModalOpen}
          source={t.nav.contact}
        />
      </header>
    </ServiceNavProvider>
  );
}
