import MarqueeLine from "../marquee/MarqueeLine";
import Container from "../container/Container";
import { formatWorkingHoursDisplay } from "@/utils/formatWorkingHoursDisplay";
import { getWorkingHours } from "@/utils/getWorkingHours";
import {
  ADDRESS,
  ADDRESS_URL,
  BODYCARE_INSTAGRAM_URL,
  CVR_NUMBER,
  EMAIL,
  CREDIT_URL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
} from "@/constants/constants";
import FooterWordmark3D from "./FooterWordmark3D";
import Button from "../buttons/Button";
import Image from "next/image";
import InstagramIcon from "../icons/InstagramIcon";
import FacebookIcon from "../icons/FacebookIcon";
import InstallAppButton from "../pwa/InstallAppButton";
import CookieSettingsLink from "../consent/CookieSettingsLink";
import { getT } from "@/i18n/server";
import { localizePath } from "@/i18n/config";
import { LEGAL_PAGES } from "@/constants/legalPages";

const heading =
  "mb-3 font-evolenta text-[14px] leading-[120%] font-light text-black/60";
const value = "text-[12px] font-semibold leading-[140%] uppercase";
const link = "xl:hover:opacity-60 transition-opacity duration-300";

/**
 * Light, compact top (contact, socials with labels, blog) that flows into the
 * dark band with the shimmering silver BOULEVARD. The gloved hand with the
 * device stands at the left, its pen crossing the word at the letter O,
 * as in the original design.
 */
export default async function Footer() {
  const { t, lang } = await getT();
  const workingHours = await getWorkingHours();
  const hoursLine = formatWorkingHoursDisplay(workingHours);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden">
      <MarqueeLine className="" />

      <div className="relative">
        {/* Light top */}
        <Container className="relative z-20">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-8 xl:gap-x-14 lg:pl-[38%] pt-10 lg:pt-14 pb-[12vw] sm:pb-[14vw] lg:pb-14">
            <div className="flex flex-col gap-6">
              <div>
                <h2 className={heading}>{t.footer.hours}</h2>
                <p className={value}>{hoursLine}</p>
              </div>
              <div>
                <h2 className={heading}>{t.footer.address}</h2>
                <a
                  rel="noopener noreferrer nofollow"
                  href={ADDRESS_URL}
                  target="_blank"
                  className={`block max-w-[190px] ${value} ${link}`}
                >
                  {ADDRESS}
                </a>
              </div>
              <div>
                <h2 className={heading}>{t.footer.writeUs}</h2>
                <a
                  rel="noopener noreferrer nofollow"
                  href={`mailto:${EMAIL}`}
                  className={`block whitespace-nowrap text-[11px] min-[400px]:text-[12px] font-semibold leading-[140%] ${link}`}
                >
                  {EMAIL}
                </a>
                <p className="mt-2 text-[11px] text-black/50 uppercase">
                  {t.footer.cvr} {CVR_NUMBER}
                </p>
              </div>
            </div>

            <div>
              <h2 className={heading}>{t.footer.followUs}</h2>
              <ul className="flex flex-col gap-3.5 text-[13px] font-medium">
                <li>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2.5 ${link}`}>
                    <InstagramIcon className="size-5 shrink-0" />
                    <span>
                      Instagram
                      <span className="block text-[11px] font-normal text-black/55">@boulevard.beauty_salon_</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={BODYCARE_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2.5 ${link}`}>
                    <InstagramIcon className="size-5 shrink-0" />
                    <span>
                      {t.footer.waxStudio}
                      <span className="block text-[11px] font-normal text-black/55">@bodycareroom_horsens</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2.5 ${link}`}>
                    <FacebookIcon className="size-[18px] shrink-0 ml-px" />
                    <span>Facebook</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
              <h2 className={heading}>{t.footer.blog}</h2>
              <Button href={localizePath("/blog", lang)} className="w-full sm:w-[220px] lg:w-full max-w-[260px] h-[48px] text-[11px] lg:text-[12px] whitespace-nowrap">
                {t.footer.readBlog} →
              </Button>
              <InstallAppButton className="w-full sm:w-[220px] lg:w-full max-w-[260px]" />
            </div>
          </div>
        </Container>

        {/* Dark band with the word */}
        <div className="relative bg-[#1d1a18] text-white">
          <Container className="relative pt-6 lg:pt-8">
            {/* Word + hand, as in the original design: the gloved hand with the
                pen stands BEHIND the word at the left, so it peeks out above
                the letter O like a little cap and fills the empty left side. */}
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute left-[1%] bottom-[18%] z-0 w-[52%] aspect-[1332/1044] [mask-image:linear-gradient(to_top,transparent_10%,#000_32%)] [-webkit-mask-image:linear-gradient(to_top,transparent_10%,#000_32%)]"
              >
                <Image
                  src="/images/footer/hand.webp"
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 52vw, 940px"
                  className="object-contain object-bottom"
                />
              </div>
              <FooterWordmark3D text="Boulevard" className="relative z-10" />
            </div>

            {/* credits + legal: one line from 1200px; below that the legal links get a row of their own, so they never run into the WEBBOND credit */}
            <div className="relative z-30 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-6 min-[75rem]:flex-nowrap border-t border-white/10 mt-4 py-5 uppercase tracking-[0.04em]">
              <p className="shrink-0 whitespace-nowrap text-[8.5px] lg:text-[9px] font-medium text-white/50">© {year} · Boulevard {t.footer.salon} · CVR {CVR_NUMBER}</p>
              <nav aria-label={t.footer.legal} className="flex flex-wrap gap-x-3 gap-y-1.5 md:order-last md:w-full min-[75rem]:order-none min-[75rem]:w-auto min-[75rem]:flex-nowrap text-[8px] font-medium tracking-[0.02em] text-white/55">
                {LEGAL_PAGES.map((page) => (
                  <a key={page.key} href={localizePath(`/${page.slug}`, lang)} className={`whitespace-nowrap ${link}`}>
                    {page.title[lang]}
                  </a>
                ))}
                <CookieSettingsLink className={`whitespace-nowrap uppercase ${link}`} />
              </nav>
              <a href={CREDIT_URL} target="_blank" rel="noopener noreferrer" className={`flex shrink-0 items-center gap-3 whitespace-nowrap text-[10px] font-medium text-white/80 ${link}`}>
                <span>Created by</span>
                <Image src="/images/footer/webbond-planet.webp" alt="" width={192} height={192} sizes="44px" className="block size-9 lg:size-11 shrink-0" />
                <Image src="/images/footer/webbond-wordmark.webp" alt="WEBBOND" width={407} height={48} className="block h-[15px] lg:h-[17px] w-auto shrink-0" />
              </a>
            </div>
          </Container>
        </div>

      </div>
    </footer>
  );
}
