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
} from "@/constants/constants";
import SocialsGroup from "./SocialsGroup";
import FooterWordmark3D from "./FooterWordmark3D";
import Button from "../buttons/Button";
import Image from "next/image";
import CodeSiteIcon from "../icons/CodeSiteIcon";
import { getT } from "@/i18n/server";
import { localizePath } from "@/i18n/config";

/**
 * Footer in two parts, in the original layout:
 * - light top: info columns, socials + blog button, spatulas photo;
 * - dark band: the big shimmering silver BOULEVARD across the full width,
 *   with the gloved hand + device crossing it at the letter O, and the credits.
 */
export default async function Footer() {
  const { t, lang } = await getT();
  const workingHours = await getWorkingHours();
  const hoursLine = formatWorkingHoursDisplay(workingHours);

  return (
    <footer className="relative overflow-hidden">
      <MarqueeLine className="" />

      {/* Light top */}
      <Container className="relative">
        <div className="lg:hidden absolute -z-10 top-[-71px] right-[68px] w-[186px] h-[259px] pointer-events-none">
          <Image src="/images/footer/spatulas.webp" alt="" fill className="object-cover" />
        </div>
        <div className="hidden lg:block absolute top-[-71px] right-[-188px] w-[354px] h-[313px] pointer-events-none">
          <Image src="/images/footer/spatulas-desk.webp" alt="" fill className="-z-10 object-cover" />
        </div>

        <div className="flex flex-col lg:flex-row-reverse lg:justify-end gap-[54px] pt-25 lg:pt-[116px] pb-[150px] sm:pb-[180px] lg:pb-[230px]">
          <div className="flex flex-col gap-[54px] lg:flex-row ">
            <div className="lg:w-[118px]">
              <h2 className="text-[14px] leading-[120%] font-light font-evolenta mb-3.5">
                {t.footer.hours}
              </h2>
              <p className="text-[12px] font-semibold leading-[120%] uppercase">
                {hoursLine}
              </p>
            </div>
            <div>
              <h2 className="text-[14px] leading-[120%] font-light font-evolenta mb-3.5">
                {t.footer.address}
              </h2>
              <a
                rel="noopener noreferrer nofollow"
                href={ADDRESS_URL}
                target="_blank"
                className="block max-w-[148px] text-[12px] font-semibold leading-[120%] uppercase"
              >
                {ADDRESS}
              </a>
            </div>

            <div className="flex flex-col gap-[54px] lg:gap-[27px]">
              <div>
                <h2 className="text-[14px] leading-[120%] font-light font-evolenta mb-3.5">
                  {t.footer.cvr}
                </h2>
                <p className="text-[12px] font-semibold leading-[120%] uppercase">
                  {CVR_NUMBER}
                </p>
              </div>
              <div>
                <h2 className="text-[14px] leading-[120%] font-light font-evolenta mb-3.5">
                  {t.footer.writeUs}
                </h2>
                <a
                  rel="noopener noreferrer nofollow"
                  href={`mailto:${EMAIL}`}
                  target="_blank"
                  className="block text-[12px] font-semibold leading-[120%] uppercase"
                >
                  {EMAIL}
                </a>
              </div>
              <div>
                <h2 className="text-[14px] leading-[120%] font-light font-evolenta mb-3.5">
                  {t.footer.waxStudio}
                </h2>
                <a
                  href={BODYCARE_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[12px] font-semibold leading-[120%] uppercase"
                >
                  Body Care Room →
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center gap-[54px] xl:gap-[271px]">
            <SocialsGroup />
            <Button href={localizePath("/blog", lang)} className="sm:w-[182px] h-[52px]">
              {t.footer.blog}
            </Button>
          </div>
        </div>
      </Container>

      {/* Dark band with the word; the hand rises from it into the light part */}
      <div className="relative bg-[#1d1a18] text-white">
        <Container className="relative pt-8 lg:pt-10 pb-24 lg:pb-16">
          <FooterWordmark3D text="Boulevard" className="relative z-20" />

          {/* soft light behind the black glove */}
          <div
            aria-hidden
            className="pointer-events-none absolute z-0 left-[-4%] bottom-0 w-[55%] lg:w-[48%] aspect-[2/1] rounded-t-full bg-[radial-gradient(ellipse_at_bottom,rgba(255,255,255,0.14),rgba(255,255,255,0)_70%)]"
          />
          {/* hand at the letter O: the pen rises into the light part, the letters run over the glove */}
          <div className="pointer-events-none absolute z-10 left-[-8%] lg:left-[-30px] xl:left-[-40px] bottom-[-18px] lg:bottom-[-30px] w-[62%] sm:w-[48%] lg:w-[520px] xl:w-[666px] aspect-[666/522]">
            <Image
              src="/images/footer/hand.webp"
              alt=""
              fill
              sizes="(max-width: 1024px) 60vw, 666px"
              className="object-contain object-bottom"
            />
          </div>

          <div className="absolute z-30 bottom-6 lg:bottom-6 right-5 lg:right-6 text-right">
            <p className="mb-2 text-[8px] leading-[120%] font-medium uppercase text-white/60">
              Created by:
            </p>
            <a
              href={CREDIT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-end gap-1.5 mb-1"
            >
              <Image
                src="/images/footer/webbond-planet.webp"
                alt=""
                width={22}
                height={22}
                className="size-[22px]"
              />
              <Image
                src="/images/footer/webbond-wordmark.webp"
                alt="WEBBOND"
                width={76}
                height={9}
                className="h-[9px] w-auto"
              />
            </a>
            <a
              href={CODE_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block invert"
            >
              <CodeSiteIcon />
            </a>
          </div>
        </Container>
      </div>
    </footer>
  );
}
