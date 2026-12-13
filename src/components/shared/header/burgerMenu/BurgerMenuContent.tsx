"use client";
import { useT } from "@/i18n/LangProvider";
import InstallAppButton from "@/components/shared/pwa/InstallAppButton";

import { Dispatch, SetStateAction } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  burgerMenuVariants,
  burgerListVariants,
} from "@/utils/animationVariants";
import MobileNavMenu from "./MobileNavMenu";
import Container from "../../container/Container";
import Button from "../../buttons/Button";
import InstagramIcon from "../../icons/InstagramIcon";
import FacebookIcon from "../../icons/FacebookIcon";
import {
  BODYCARE_INSTAGRAM_URL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
} from "@/constants/constants";

interface BurgerMenuContentProps {
  isOpen: boolean;
  setIsOpenBurgerMenu: Dispatch<SetStateAction<boolean>>;
  onContactClick?: () => void;
}

export default function BurgerMenuContent({
  isOpen,
  setIsOpenBurgerMenu,
  onContactClick,
}: BurgerMenuContentProps) {
  const { t } = useT();
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mobile-menu"
          className="lg:hidden fixed right-0 top-0 z-40 pt-[72px] w-full h-dvh max-h-dvh bg-beige overflow-hidden no-doc-scroll"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={burgerMenuVariants}
        >
          {/* keep the bar behind logo / mic / book button dark, as on the page */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-[72px] bg-[#1d1a18]" />
          <Container
            className="flex flex-col justify-between gap-10 h-full pt-6 pb-[max(20px,env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain scrollbar scrollbar-w-[2px] scrollbar-thumb-rounded-full 
          scrollbar-track-rounded-full scrollbar-thumb-brown/60 scrollbar-track-transparent"
          >
            {/* Меню */}
            <motion.div
              variants={burgerListVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <MobileNavMenu setIsOpenBurgerMenu={setIsOpenBurgerMenu} />
            </motion.div>
            <motion.div
              variants={burgerListVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="-mx-5 sm:-mx-8 -mb-[max(20px,env(safe-area-inset-bottom))] px-5 sm:px-8 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] rounded-t-[24px] bg-[#1d1a18] text-white"
            >
              <Button
                type="button"
                variant="brown"
                className="w-full h-12"
                onClick={() => {
                  setIsOpenBurgerMenu(false);
                  onContactClick?.();
                }}
              >
                {t.nav.contact}
              </Button>
              <InstallAppButton className="mt-3" />
              <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] uppercase tracking-[0.04em]">
                {[
                  { href: INSTAGRAM_URL, label: "Salon", Icon: InstagramIcon },
                  { href: BODYCARE_INSTAGRAM_URL, label: t.footer.waxStudio, Icon: InstagramIcon },
                  { href: FACEBOOK_URL, label: "Facebook", Icon: FacebookIcon },
                ].map(({ href, label, Icon }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-[14px] border border-white/15 bg-white/5 text-white/85 px-2 py-2.5 text-center leading-[120%] active:scale-[98%] transition-transform"
                  >
                    <Icon className="size-5" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </motion.div>
          </Container>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
