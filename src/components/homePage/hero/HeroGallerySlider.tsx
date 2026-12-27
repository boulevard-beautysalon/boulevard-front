"use client";
import Image from "next/image";
import { SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { useLang } from "@/i18n/LangProvider";
import SwiperWrapper from "@/components/shared/swper/SwiperWrapper";
import { HeroGalleryImage } from "@/components/homePage/hero/heroImages";

interface HeroGallerySliderProps {
  images: HeroGalleryImage[];
}

export default function HeroGallerySlider({ images }: HeroGallerySliderProps) {
  const lang = useLang();
  return (
    <SwiperWrapper
      loop={true}
      breakpoints={{
        0: {
          slidesPerView: 1,
        },
      }}
      swiperClassName="h-full w-full"
      showNavigation={false}
      additionalModules={[Autoplay]}
      additionalOptions={{
        autoplay: {
          delay: 3000,
          disableOnInteraction: false,
        },
      }}
    >
      {images.map((image, index) => (
        <SwiperSlide key={index}>
          <Image
            src={image.url}
            alt={image.alt[lang]}
            fill
            className="object-cover"
            sizes="100vw"
            priority={index === 0}
            placeholder="blur"
            blurDataURL={image.blurDataURL}
          />
        </SwiperSlide>
      ))}
    </SwiperWrapper>
  );
}
