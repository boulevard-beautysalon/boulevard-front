import { WaxBeadCluster } from "@/components/shared/decor/WaxBead";
import { getT } from "@/i18n/server";
import Button from "@/components/shared/buttons/Button";
import Container from "@/components/shared/container/Container";
import { IMAGE_ALTS } from "@/i18n/imageAlts";
import Image from "next/image";
import * as motion from "motion/react-client";
import { fadeInAnimation } from "@/utils/animationVariants";

export default async function Course() {
  const { t, lang } = await getT();
  return (
    <section className="pb-14 lg:pb-20">
      <Container>
        <motion.div
          initial="hidden"
          whileInView="visible"
          exit="exit"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeInAnimation({
            delay: 0.2,
            x: -70,

            duration: 1.5,
          })}
          className="flex flex-col gap-8 sm:gap-5 sm:flex-row-reverse mb-6 lg:mb-9"
        >
          <div className="sm:w-[267px] relative">
            <div className="relative rounded-t-[20px] rounded-b-[40px] bg-white/10 shadow-[inset_0px_4px_12.6px_rgba(255,255,255,0.12)] backdrop-blur-[2px]">
              <div
                className="absolute inset-0 rounded-t-[20px] rounded-b-[40px] pointer-events-none"
                style={{
                  background:
                    "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
                  padding: "1px",
                  WebkitMask:
                    "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                }}
              />
              <div className="pt-6 px-6">
                <h2 className="mb-8 font-evolenta text-[32px] leading-[120%] font-normal uppercase text-black">
                  {t.home.courseTitle}
                </h2>
                <p className="mb-8 lg:mb-[65px] text-[14px] lg:text-[14px] leading-[120%] font-normal text-black">
                  {t.home.courseText}
                </p>
              </div>
              <Button
                href="https://www.learnwax.eu/"
                linkType="external"
                variant="brown"
                className="w-full h-[68px]"
              >
                {t.home.courseCta}
              </Button>
            </div>
          </div>

          <div className="relative sm:w-[calc(100%-267px-20px)] h-[150px] xs:h-50 sm:h-auto rounded-[16px] overflow-hidden">
            <Image
              src="/images/homePage/course/imageOne.webp"
              alt={IMAGE_ALTS.course[lang]}
              fill
              sizes="(max-width: 639px) 100vw, 70vw"
              className="object-cover object-[center_73%]"
            />
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          exit="exit"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeInAnimation({
            delay: 0.2,
            x: 70,

            duration: 1.5,
          })}
          className="flex flex-col gap-8 sm:gap-5 sm:flex-row"
        >
          <div className="relative sm:w-[267px]">
            <WaxBeadCluster className="absolute top-5 right-5 z-10" />
            <div className="relative rounded-t-[20px] rounded-b-[40px] bg-white/10 shadow-[inset_0px_4px_12.6px_rgba(255,255,255,0.12)] backdrop-blur-[2px]">
              <div
                className="absolute inset-0 rounded-t-[20px] rounded-b-[40px] pointer-events-none"
                style={{
                  background:
                    "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
                  padding: "1px",
                  WebkitMask:
                    "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                }}
              />
              <div className="pt-6 px-6">
                <h2 className="mb-9 font-evolenta text-[32px] leading-[120%] font-normal uppercase text-black">
                  {t.home.giftText}
                </h2>
              </div>
              <Button
                href="/gavekort"
                variant="black"
                className="w-full h-[68px]"
              >
                {t.home.giftCta}
              </Button>
            </div>
          </div>

          <div className="sm:w-[calc(100%-267px-20px)] grid grid-cols-2 items-center gap-3 lg:gap-6 rounded-[16px] bg-white/60 p-3 lg:p-6">
            {[
              { src: "/images/gavekortPage/design/gift-front.webp", alt: IMAGE_ALTS.giftCardFront[lang] },
              { src: "/images/gavekortPage/design/gift-back.webp", alt: IMAGE_ALTS.giftCardBack[lang] },
            ].map((card) => (
              <div
                key={card.src}
                className="relative w-full aspect-[2494/1765] rounded-[10px] lg:rounded-[14px] overflow-hidden shadow-[0_14px_40px_rgba(29,26,24,0.16)]"
              >
                <Image src={card.src} alt={card.alt} fill sizes="(max-width: 640px) 50vw, 40vw" className="object-cover" />
              </div>
            ))}
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
