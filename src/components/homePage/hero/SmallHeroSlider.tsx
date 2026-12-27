"use client";

import { WaxBeadCluster } from "@/components/shared/decor/WaxBead";
import { useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";
import Image from "next/image";
import { SwiperSlide } from "swiper/react";
import type { SwiperOptions } from "swiper/types";
import SwiperWrapper from "@/components/shared/swper/SwiperWrapper";
import AppLightbox from "@/components/shared/lightbox/AppLightbox";
import {
  HeroGalleryImage,
  SMALL_HERO_SLIDER_IMAGES,
} from "@/components/homePage/hero/heroImages";
import { useLang } from "@/i18n/LangProvider";
import * as motion from "motion/react-client";
import { fadeInAnimation } from "@/utils/animationVariants";

interface SmallHeroSliderProps {
  images?: HeroGalleryImage[];
}

const HERO_SWIPER_BREAKPOINTS: SwiperOptions["breakpoints"] = {
  0: {
    spaceBetween: 20,
    slidesPerView: 1,
  },
};

const HERO_SWIPER_OPTIONS: Partial<SwiperOptions> = {
  watchOverflow: false,
};

export default function SmallHeroSlider({
  images = SMALL_HERO_SLIDER_IMAGES,
}: SmallHeroSliderProps) {
  const lang = useLang();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const lightboxSlides = useMemo(
    () =>
      images.map((img) => ({
        src: img.url,
        alt: img.alt[lang],
      })),
    [images, lang],
  );

  const handleSlideImageClick = (clickedIndex: number) => {
    setLightboxIndex(clickedIndex);
    setLightboxOpen(true);
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      exit="exit"
      viewport={{ once: true, amount: 0.1 }}
      variants={fadeInAnimation({
        delay: 0.2,
        x: 70,
        opacity: 0.01,
        duration: 1.5,
      })}
      className={twMerge(
        "absolute bottom-[-360px] left-5 xs:left-auto sm:bottom-[-60px] lg:bottom-auto lg:top-[112px] xs:right-5 sm:right-8 lg:right-10 2xl:right-14 z-20 w-[calc(100%-40px)] xs:w-[260px] sm:w-[300px] lg:w-[400px] xl:w-[460px] 2xl:w-[520px] min-h-[326px] rounded-[18px] overflow-visible",
        lightboxOpen && "no-doc-scroll",
      )}
    >
      <div className="max-w-[260px] mb-8 lg:mb-10 flex items-center gap-4">
        <WaxBeadCluster />{" "}
        <p className="text-beige text-[12px] leading-[120%] font-light">
          Professionelle behandlinger med fokus på kvalitet, naturlige
          resultater og individuel tilgang
        </p>
      </div>

      <div className="relative isolate w-full">
        <SwiperWrapper
          loop
          breakpoints={HERO_SWIPER_BREAKPOINTS}
          swiperClassName="h-[222px] xs:h-[260px] sm:h-[320px] lg:h-[clamp(300px,calc(100svh-230px),460px)] xl:h-[clamp(300px,calc(100svh-230px),540px)] 2xl:h-[clamp(300px,calc(100svh-230px),600px)] w-full rounded-[18px] overflow-hidden"
          showNavigation
          buttonsPosition="onSlides"
          additionalOptions={HERO_SWIPER_OPTIONS}
        >
          {images.map((image, index) => (
            <SwiperSlide key={image.url ?? index}>
              <div
                role="button"
                tabIndex={0}
                className="relative h-full w-full cursor-pointer rounded-[18px] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-beige focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                onClick={() => handleSlideImageClick(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSlideImageClick(index);
                  }
                }}
              >
                <Image
                  src={image.url}
                  alt={image.alt[lang]}
                  fill
                  className="object-cover rounded-[18px]"
                  sizes="(max-width: 431px) 100vw, (max-width: 639px) 260px, (max-width: 1023px) 300px, 520px"
                  priority={index === 0}
                  placeholder="blur"
                  blurDataURL={image.blurDataURL}
                />
              </div>
            </SwiperSlide>
          ))}
        </SwiperWrapper>
      </div>

      <AppLightbox
        open={lightboxOpen && lightboxSlides.length > 0}
        index={lightboxIndex}
        slides={lightboxSlides}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
      />
    </motion.div>
  );
}
