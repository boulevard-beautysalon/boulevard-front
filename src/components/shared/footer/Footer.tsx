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
 * Light footer in the original layout (info, socials + blog button, spatulas,
 * the hand with the device crossing the big word at the letter O, credits).
 * Only the big BOULEVARD is new: dark brushed-graphite gradient text.
 */
export default async function Footer() {
  const { t, lang } = await getT();
  const workingHours = await getWorkingHours();
  const hoursLine = formatWorkingHoursDisplay(workingHours);

  return (
    <footer className="relative overflow-hidden">
      <MarqueeLine className="" />
      <Container className="relative">
        <FooterWordmark3D
          text="Boulevard"
          vertical
          className="lg:hidden absolute -z-20 top-[21px] right-0 w-[73px] h-[559px] pointer-events-none"
        />

        <FooterWordmark3D
          text="Boulevard"
          className="hidden lg:block absolute -z-20 bottom-[-6px] left-[-3px] xl:left-[-11px] lg:w-[1024px] xl:w-[1291px] pointer-events-none"
        />

        <div className="lg:hidden absolute -z-10 top-[-71px] right-[68px] w-[186px] h-[259px] pointer-events-none">
          <Image
            src="/images/footer/spatulas.webp"
            alt=""
            fill
            className="object-cover"
          />
        </div>

        <div className="hidden lg:block absolute top-[-71px] right-[-188px] w-[354px] h-[313px] pointer-events-none">
          <Image
            src="/images/footer/spatulas-desk.webp"
            alt=""
            fill
            className="-z-10 object-cover"
          />
        </div>

        <div className="lg:hidden absolute -z-10 bottom-0 right-0 w-[341px] h-[418px] pointer-events-none">
          <Image
            src="/images/footer/hand-mob.webp"
            alt=""
            fill
            className="object-cover"
          />
        </div>

        {/* The hand crosses in front of the word, at the letter O */}
        <div className="hidden lg:block absolute -z-10 left-[-16px] bottom-3 xl:bottom-0 xl:left-[0px] w-[666px] h-[522px] pointer-events-none">
          <Image
            src="/images/footer/hand.webp"
            alt=""
            fill
            className="object-cover"
          />
        </div>

        <div className="flex flex-col lg:flex-row-reverse lg:justify-end gap-[54px] pt-25 lg:pt-[116px] pb-[127px] lg:pb-[227px]">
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

        <div className="absolute bottom-8 lg:bottom-13 xl:bottom-18 left-5 lg:left-auto lg:right-4 xl:right-7 lg:scale-85 xl:scale-100">
          <p className="mb-3 text-[8px] leading-[120%] font-medium uppercase">
            Created by:
          </p>
          <a
            href={CREDIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 mb-1"
          >
            <Image
              src="/images/footer/webbond-planet.webp"
              alt=""
              width={22}
              height={22}
              className="size-[22px]"
            />
            <Image
              src="/images/footer/webbond-wordmark-dark.webp"
              alt="WEBBOND"
              width={76}
              height={9}
              className="h-[9px] w-auto"
            />
          </a>
          <a href={CODE_SITE_URL} target="_blank" rel="noopener noreferrer">
            <CodeSiteIcon />
          </a>
        </div>
      </Container>
    </footer>
  );
}
