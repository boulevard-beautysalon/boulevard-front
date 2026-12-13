"use client";
import { SwiperSlide } from "swiper/react";
import SwiperWrapper from "@/components/shared/swper/SwiperWrapper";
import { SanityImage } from "@/types/service";
import TextRevealCard from "@/components/homePage/services/TextRevealCard";
import { ReactNode } from "react";

interface TextRevealCardsSliderProps {
  slides: Array<{
    _key?: string;
    title: string;
    description: string;
    image: SanityImage | { link: string; alt: string };
    link: string;
  }>;
  uniqueKey?: string;
  component?: ReactNode;
}

export default function TextRevealCardsSlider({
  slides,
  uniqueKey,
  component,
}: TextRevealCardsSliderProps) {
  if (!slides || !slides?.length) return null;

  return (
    <SwiperWrapper
      breakpoints={{
        0: {
          spaceBetween: 20,
          slidesPerView: "auto",
        },
      }}
      loop={true}
      uniqueKey={uniqueKey}
      component={component}
      swiperClassName="text-reveal-cards-slider"
      buttonsClassName="bleed-align-right"
      buttonsPosition="center"
    >
      {slides.map((slide, idx) => (
        <SwiperSlide key={idx}>
          <TextRevealCard slide={slide} isAboveTheFold={idx === 0} />
        </SwiperSlide>
      ))}
    </SwiperWrapper>
  );
}
