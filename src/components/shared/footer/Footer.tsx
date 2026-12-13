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
  CODE_SITE_URL,
  CREDIT_URL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
} from "@/constants/constants";
import FooterWordmark3D from "./FooterWordmark3D";
import Button from "../buttons/Button";
import Image from "next/image";
import CodeSiteIcon from "../icons/CodeSiteIcon";
import InstagramIcon from "../icons/InstagramIcon";
import FacebookIcon from "../icons/FacebookIcon";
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
          <div className="grid gap-8 sm:gap-10 sm:grid-cols-2 lg:pl-[34%] xl:grid-cols-3 lg:gap-x-10 pt-10 lg:pt-14 pb-[26vw] sm:pb-[24vw] lg:pb-12 lg:min-h-[min(27vw,440px)]">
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
                  className={`block break-all ${value} ${link}`}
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

            <div className="flex flex-col gap-4">
              <h2 className={heading}>{t.footer.blog}</h2>
              <Button href={localizePath("/blog", lang)} className="w-full sm:w-[200px] h-[48px]">
                {t.footer.readBlog} →
              </Button>
            </div>
          </div>
        </Container>

        {/* Dark band with the word */}
        <div className="relative bg-[#1d1a18] text-white">
          <Container className="relative pt-6 lg:pt-8">
            {/* Word + hand: the hand stands at the left like in the original design
                (52% of the word's width, bottom on the word's bottom), the pen
                rising over the letter O into the light part above. */}
            <div className="relative">
              <FooterWordmark3D text="Boulevard" className="relative z-0" />
              <div aria-hidden className="pointer-events-none absolute left-0 bottom-0 z-10 w-[52%] aspect-[1332/1044]">
                <Image
                  src="/images/footer/hand.webp"
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 52vw, 830px"
                  className="object-contain object-bottom"
                />
              </div>
            </div>

            {/* credits + legal */}
            <div className="relative z-30 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-t border-white/10 mt-4 py-5 text-[10px] lg:text-[11px] font-medium uppercase tracking-[0.08em] text-white/60">
              <p>© {year} · Boulevard {t.footer.salon}, Horsens · CVR {CVR_NUMBER}</p>
              <nav aria-label={t.footer.legal} className="flex flex-wrap gap-x-4 gap-y-2">
                {LEGAL_PAGES.map((page) => (
                  <a key={page.key} href={localizePath(`/${page.slug}`, lang)} className={`text-white/80 ${link}`}>
                    {page.title[lang]}
                  </a>
                ))}
                <CookieSettingsLink className={`text-white/80 uppercase ${link}`} />
              </nav>
              <div className="flex items-center gap-4">
                <a href={CREDIT_URL} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 ${link}`}>
                  <span>Created by</span>
                  <Image src="/images/footer/webbond-planet.webp" alt="" width={22} height={22} className="size-[22px]" />
                  <Image src="/images/footer/webbond-wordmark.webp" alt="WEBBOND" width={76} height={9} className="h-[9px] w-auto" />
                </a>
                <a href={CODE_SITE_URL} target="_blank" rel="noopener noreferrer" className={`inline-block invert ${link}`}>
                  <CodeSiteIcon />
                </a>
              </div>
            </div>
          </Container>
        </div>

      </div>
    </footer>
  );
}
