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

      {/* Info */}
      <Container className="relative">
        <div className="grid gap-[54px] sm:grid-cols-2 lg:grid-cols-[auto_auto_auto_1fr] lg:gap-x-16 xl:gap-x-24 pt-20 lg:pt-[96px] pb-16 lg:pb-20">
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
          <div className="lg:justify-self-end max-w-[320px]">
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

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8 pb-12 lg:pb-16">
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
      <div className="bg-black text-white">
        <Container className="pt-10 lg:pt-14">
          <FooterWordmark3D text="Boulevard" />

          <div className="mt-6 lg:mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-t border-white/15 py-6 lg:py-8 text-[11px] lg:text-[12px] font-medium uppercase tracking-[0.08em]">
            <p className="text-white/80">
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
              <span className="text-white/80">{t.footer.createdBy}</span>
              <WebBondIcon className="h-[14px] w-auto text-white" />
            </a>
          </div>
        </Container>
      </div>
    </footer>
  );
}
