import type { Locale } from "@/i18n/config";

export interface HeroGalleryImage {
  url: string;
  alt: Record<Locale, string>;
  blurDataURL: string;
}

export const HERO_GALLERY_IMAGES: HeroGalleryImage[] = [
  {
    url: "/images/homePage/hero/imageOne.webp",
    alt: { da: "Reception i Boulevard Beauty Salon i Horsens", en: "Reception at Boulevard Beauty Salon in Horsens" },
    blurDataURL:
      "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADwAQCdASoKAAoAA4BaJZQC7AD8JgL+MoAA/I7x8o1tZ25wNA1ghl4riA3ZbtRxlzeae/qQAK+ICj7XcTRsWttn1Idx+MlrgAA=",
  },
  {
    url: "/images/homePage/hero/imageThree.webp",
    alt: { da: "BOULEVARD Beauty Salon skilt i salonen i Horsens", en: "BOULEVARD Beauty Salon sign in the salon in Horsens" },
    blurDataURL:
      "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADQAQCdASoKAAoAA4BaJQBOgBsn8C8IkAD45PNmVbKATVeTDks78MlUNCM5lAMqBuXF8OknJCUelCQCKBH9VkAA",
  },
  {
    url: "/images/homePage/hero/imageFour.webp",
    alt: { da: "Behandlingsrum til voks og ansigtsbehandling i Horsens", en: "Treatment room for waxing and facials in Horsens" },
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoKAAoAA4BaJZQCdADZutWFAAD+lPwmih6+Sz4xKBUGlRa3z8Sg8nSjtKY9jhjJT79iwJZR3V5oyaypjY9zkqAA",
  },
  {
    url: "/images/homePage/hero/imageFive.webp",
    alt: { da: "Lys venteafdeling i Boulevard Beauty Salon, Horsens", en: "Bright waiting area at Boulevard Beauty Salon, Horsens" },
    blurDataURL:
      "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAACQAQCdASoKAAoAA4BaJZwAAlaFzPAA4jVSqf+4tfpS67fGEQ3//6tnkBtneq/XYgQ19uceKQiIixqcp8Rqn3mrfxmCC6znAgAAAA==",
  },
];

const SLIDE_BLUR_PLACEHOLDER =
  "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADwAQCdASoKAAoAA4BaJZQC7AD8JgL+MoAA/I7x8o1tZ25wNA1ghl4riA3ZbtRxlzeae/qQAK+ICj7XcTRsWttn1Idx+MlrgAA=";

/** Hero side slider. Makeup/hair photos removed 2026-12-20 (salon no longer offers them). */
export const SMALL_HERO_SLIDER_IMAGES: HeroGalleryImage[] = [
  {
    url: "/images/homePage/hero/slideOne.webp",
    alt: {
      da: "Babyboomer negle med guldglimmer og fransk fade",
      en: "Babyboomer nails with gold glitter and a French fade",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideThree.webp",
    alt: {
      da: "Velformet bryn efter brow lamination og farve",
      en: "Well-shaped brow after brow lamination and tint",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideFive.webp",
    alt: {
      da: "Kosmetolog klargør apparat til kropsbehandling i salonen",
      en: "Beautician preparing a body treatment device in the salon",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideSix.webp",
    alt: {
      da: "Pressoterapi med lymfedrænagedragt hos Boulevard i Horsens",
      en: "Pressotherapy with a lymphatic drainage suit at Boulevard in Horsens",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideSeven.webp",
    alt: {
      da: "Voksbehandling af ben hos Boulevard i Horsens",
      en: "Leg waxing at Boulevard in Horsens",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideNine.webp",
    alt: {
      da: "Lange negle med gel polish og diskret glimmer",
      en: "Long nails with gel polish and subtle glitter",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideTen.webp",
    alt: {
      da: "LED lysbehandling af ansigtet med grønt lys",
      en: "LED light therapy for the face with green light",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideEleven.webp",
    alt: {
      da: "Kosmetolog viser ampul med peelingprodukt",
      en: "Beautician holding a vial of peel product",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideFourteen.webp",
    alt: {
      da: "Kosmetolog udfører microneedling i ansigtet",
      en: "Beautician performing facial microneedling",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideFifteen.webp",
    alt: {
      da: "Lyseblå gel polish på korte, firkantede negle",
      en: "Light blue gel polish on short square nails",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideSixteen.webp",
    alt: {
      da: "Naturlig manicure med nude gel polish",
      en: "Natural manicure with nude gel polish",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
  {
    url: "/images/homePage/hero/slideSeventeen.webp",
    alt: {
      da: "Klassisk french manicure med hvide spidser",
      en: "Classic French manicure with white tips",
    },
    blurDataURL: SLIDE_BLUR_PLACEHOLDER,
  },
];
