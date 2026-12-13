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
import WebBondIcon from "../icons/WebbondIcon";
import InstagramIcon from "../icons/InstagramIcon";
import WebbondGlobe from "../icons/WebbondGlobe";
import Image from "next/image";
import { getT } from "@/i18n/server";
import { localizePath } from "@/i18n/config";

const headingClass =
  "text-[14px] leading-[120%] font-light font-evolenta mb-3.5";
const valueClass = "text-[12px] font-semibold leading-[120%] uppercase";
const linkClass =
  "xl:hover:opacity-60 transition-opacity duration-300 underline-offset-4";

export default async function Footer() {
  const { t, lang } = await getT();
  const workingHours = await getWorkingHours();
  const hoursLine = formatWorkingHoursDisplay(workingHours);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden">
      <MarqueeLine />

      {/* Info, with the cut-out hand + silver pen photo on the left */}
      <Container className="relative">
        <div className="lg:hidden absolute -z-10 bottom-0 right-0 w-[220px] h-[270px] pointer-events-none">
          <Image
            src="/images/footer/hand-mob.webp"
            alt=""
            fill
            sizes="220px"
            className="object-contain object-bottom"
          />
        </div>
        <div className="hidden lg:block absolute -z-10 left-[-16px] xl:left-0 bottom-0 w-[520px] xl:w-[600px] aspect-[666/522] pointer-events-none">
          <Image
            src="/images/footer/hand.webp"
            alt=""
            fill
            sizes="600px"
            className="object-contain object-bottom"
          />
        </div>
        <div className="lg:ml-[44%] grid gap-[54px] sm:grid-cols-2 lg:gap-x-14 pt-20 lg:pt-[96px] pb-16 lg:pb-20">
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
          <div className="flex flex-col gap-[27px]">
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
                className={`${valueClass} ${linkClass}`}
              >
                {EMAIL}
              </a>
            </div>
          </div>

          {/* Sister waxing studio: cross-link to push waxing */}
          <div className="max-w-[320px]">
            <h2 className={headingClass}>{t.footer.waxStudio}</h2>
            <p className="mb-4 text-[13px] leading-[140%] font-light">
              {t.footer.waxStudioText}
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] font-semibold uppercase">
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
                className={`underline ${linkClass}`}
              >
                {t.footer.waxStudioSite} →
              </a>
            </div>
          </div>
        </div>

        <div className="lg:ml-[44%] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8 pb-[240px] sm:pb-16 lg:pb-[120px]">
          <SocialsGroup />
          <Button
            href={localizePath("/blog", lang)}
            className="sm:w-[182px] h-[52px]"
          >
            {t.footer.blog}
          </Button>
        </div>
      </Container>

      {/* Black band with the silver wordmark (zuhvala-style) */}
      <div className="bg-[linear-gradient(180deg,#e2dbd3_0%,#cfc6bc_100%)] text-black">
        <Container className="pt-10 lg:pt-14">
          <FooterWordmark3D text="Boulevard" />

          <div className="mt-6 lg:mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-t border-black/10 py-6 lg:py-8 text-[11px] lg:text-[12px] font-medium uppercase tracking-[0.08em]">
            <p className="text-black/70">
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
              <span className="text-black/70">{t.footer.createdBy}</span>
              <span className="flex items-center gap-1.5">
                <WebbondGlobe className="size-[26px]" />
                <WebBondIcon className="h-[15px] w-auto text-black" />
              </span>
            </a>
          </div>
        </Container>
      </div>
    </footer>
  );
}
