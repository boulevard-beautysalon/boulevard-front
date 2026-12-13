import MarqueeLine from "../marquee/MarqueeLine";
import Container from "../container/Container";
import { formatWorkingHoursDisplay } from "@/utils/formatWorkingHoursDisplay";
import { getWorkingHours } from "@/utils/getWorkingHours";
import {
  ADDRESS,
  ADDRESS_URL,
  BODYCARE_INSTAGRAM_URL,
  BODYCARE_SITE_URL,
  CREDIT_URL,
  CVR_NUMBER,
  EMAIL,
  INSTAGRAM_URL,
} from "@/constants/constants";
import SocialsGroup from "./SocialsGroup";
import FooterWordmark3D from "./FooterWordmark3D";
import Button from "../buttons/Button";
import InstagramIcon from "../icons/InstagramIcon";
import Image from "next/image";
import { getT } from "@/i18n/server";
import { localizePath } from "@/i18n/config";

const headingClass =
  "text-[14px] leading-[120%] font-light font-evolenta mb-3.5 text-white/60";
const valueClass = "text-[12px] font-semibold leading-[140%] uppercase";
const linkClass = "xl:hover:opacity-60 transition-opacity duration-300";

/**
 * Dark footer in the original composition: info on top, then the big silver
 * BOULEVARD with the gloved hand + device photo overlapping it, then credits.
 */
export default async function Footer() {
  const { t, lang } = await getT();
  const workingHours = await getWorkingHours();
  const hoursLine = formatWorkingHoursDisplay(workingHours);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#1d1a18] text-white">
      <MarqueeLine variant="black" className="text-silver border-y border-white/10" />

      <Container className="relative">
        {/* Info */}
        <div className="relative z-20 grid gap-[44px] sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_1.2fr] lg:gap-x-12 pt-16 lg:pt-[96px]">
          <div className="flex flex-col gap-8">
            <SocialsGroup className="[&_svg]:text-white" />
            <Button
              href={localizePath("/blog", lang)}
              variant="brown"
              className="w-full sm:w-[200px] h-[52px]"
            >
              {t.footer.blog}
            </Button>
          </div>

          <div className="flex flex-col gap-8">
            <div>
              <h2 className={headingClass}>{t.footer.hours}</h2>
              <p className={valueClass}>{hoursLine}</p>
            </div>
            <div>
              <h2 className={headingClass}>{t.footer.address}</h2>
              <a
                rel="noopener noreferrer nofollow"
                href={ADDRESS_URL}
                target="_blank"
                className={`${valueClass} ${linkClass}`}
              >
                {ADDRESS}
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <div>
              <h2 className={headingClass}>{t.footer.cvr}</h2>
              <p className={valueClass}>{CVR_NUMBER}</p>
            </div>
            <div>
              <h2 className={headingClass}>{t.footer.writeUs}</h2>
              <a
                rel="noopener noreferrer nofollow"
                href={`mailto:${EMAIL}`}
                target="_blank"
                className={`${valueClass} ${linkClass} break-all`}
              >
                {EMAIL}
              </a>
            </div>
          </div>

          {/* Sister waxing studio: cross-link to push waxing */}
          <div className="max-w-[320px]">
            <h2 className={headingClass}>{t.footer.waxStudio}</h2>
            <p className="mb-4 text-[13px] leading-[150%] font-light text-white/80">
              {t.footer.waxStudioText}
            </p>
            <div className="flex flex-col gap-2 text-[12px] font-semibold uppercase">
              <a
                href={BODYCARE_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 ${linkClass}`}
              >
                <InstagramIcon className="w-4 h-4" />
                @bodycareroom_horsens
              </a>
              <a
                href={BODYCARE_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`underline underline-offset-4 ${linkClass}`}
              >
                {t.footer.waxStudioSite} →
              </a>
            </div>
          </div>
        </div>

        {/* Big word with the hand photo over it */}
        <div className="relative mt-16 lg:mt-10 pt-[150px] sm:pt-[200px] lg:pt-[260px]">
          {/* soft light so the black glove reads on the dark background */}
          <div
            aria-hidden
            className="pointer-events-none absolute z-0 left-[2%] bottom-[8%] w-[60%] lg:w-[46%] aspect-square rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.16),rgba(255,255,255,0))]"
          />
          <FooterWordmark3D text="Boulevard" className="relative z-10" />
          <div className="pointer-events-none absolute z-20 left-[2%] lg:left-[6%] bottom-[10%] w-[52%] sm:w-[44%] lg:w-[36%] aspect-[666/522]">
            <Image
              src="/images/footer/hand.webp"
              alt=""
              fill
              sizes="(max-width: 1024px) 50vw, 460px"
              className="object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>

        {/* Credits */}
        <div className="relative z-20 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between border-t border-white/10 py-6 lg:py-8 text-[11px] lg:text-[12px] font-medium uppercase tracking-[0.08em]">
          <p className="text-white/60">
            © {year} · Boulevard {t.footer.salon}, Horsens
          </p>

          <p className="flex items-center gap-2">
            <InstagramIcon className="w-4 h-4" />
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Instagram
            </a>
            <span aria-hidden>·</span>
            <a
              href={BODYCARE_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Body Care Room
            </a>
          </p>

          <a
            href={CREDIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-3 ${linkClass}`}
          >
            <span className="text-white/60">{t.footer.createdBy}</span>
            <span className="flex items-center gap-2">
              <Image
                src="/images/footer/webbond-planet.webp"
                alt=""
                width={30}
                height={29}
                className="size-[30px]"
              />
              <Image
                src="/images/footer/webbond-wordmark.webp"
                alt="WEBBOND"
                width={102}
                height={12}
                className="h-[13px] w-auto"
              />
            </span>
          </a>
        </div>
      </Container>
    </footer>
  );
}
