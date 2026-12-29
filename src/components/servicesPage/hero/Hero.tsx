import { getT } from "@/i18n/server";
import { IMAGE_ALTS } from "@/i18n/imageAlts";
import Image from "next/image";
import Container from "@/components/shared/container/Container";
import * as motion from "motion/react-client";
import { fadeInAnimation } from "@/utils/animationVariants";

export default async function Hero() {
  const { t, lang } = await getT();
  return (
    <section
      id="hero"
      className="relative w-full pt-[200px] lg:pt-[150px] pb-5 lg:pb-10 min-h-[447px] lg:min-h-[486px]"
    >
      <div
        className="absolute -z-10 inset-0 w-full h-full rounded-b-[36px]"
        style={{
          background: `linear-gradient(0deg, rgba(0,0,0,0) -36.89%, rgba(0,0,0,0.464) 91.14%, rgba(0,0,0,0) 144.39%),
                 linear-gradient(240.18deg, rgba(0,0,0,0) 19.24%, rgba(0,0,0,0.8) 82.96%)`,
        }}
      />
      <div className="absolute -z-20 inset-0 w-full h-full rounded-b-[36px] overflow-hidden">
        <Image
          src="/images/servicesPage/hero/image.webp"
          alt={IMAGE_ALTS.servicesHero[lang]}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover md:object-[center_69%]"
        />
      </div>
      <Container>
        {" "}
        <motion.h1
          initial="hidden"
          whileInView="visible"
          exit="exit"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeInAnimation({
            scale: 0.95,
            delay: 0.3,
            x: 70,
            opacity: 0.01,
          })}
          className="max-w-[239px] lg:max-w-[497px] mb-6 lg:mb-9 font-evolenta text-[24px] lg:text-[48px] leading-[120%] font-normal uppercase text-beige"
        >
          {t.servicesHub.heroTitle}
        </motion.h1>
        <motion.p
          initial="hidden"
          whileInView="visible"
          exit="exit"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeInAnimation({
            scale: 0.95,
            delay: 0.4,
            x: -70,
            opacity: 0.01,
          })}
          className="max-w-[239px] lg:max-w-[325px] mb-6 lg:mb-9 text-[14px] lg:text-[16px] leading-[120%] font-light text-beige"
        >
          {t.servicesHub.heroText}
        </motion.p>
      </Container>
    </section>
  );
}
