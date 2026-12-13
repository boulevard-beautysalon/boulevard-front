import type { PortableTextBlock } from "@portabletext/react";
import type { FaqSection } from "@/types/faq";
import type { PageSeo, SanityImage } from "@/types/page";

export interface ServicePagePriceRow {
  _key?: string;
  name: string;
  price?: number;
  priceFrom?: boolean;
  duration?: string;
}

export interface ServicePageLink {
  title: string;
  navLabel?: string;
  slug: string;
  bookingUrl?: string | null;
  heroImage?: SanityImage | null;
  intro?: string;
}

export type ServicePageGalleryImage = SanityImage & {
  _key: string;
  alt?: string;
  caption?: string;
  dimensions?: { width: number; height: number } | null;
};

export interface ServicePageRelatedPost {
  heroTitle: string;
  heroDescription?: string;
  category?: string | null;
  slug: string;
  heroDesktopImage?: SanityImage | null;
  heroMobileImage?: SanityImage | null;
}

export interface ServicePage {
  _id: string;
  _updatedAt?: string;
  title: string;
  slug: string;
  navLabel?: string;
  intro: string;
  bookingButton?: { label?: string; url?: string };
  heroImage?: SanityImage | null;
  priceTable?: ServicePagePriceRow[];
  gallery?: ServicePageGalleryImage[] | null;
  whatIsTitle?: string;
  whatIs?: string;
  steps?: string[];
  aftercare?: string[];
  whyUs?: string[];
  body?: PortableTextBlock[];
  faq?: FaqSection;
  relatedServices?: ServicePageLink[];
  relatedPosts?: ServicePageRelatedPost[];
  updatedAt?: string;
  seo?: PageSeo | null;
}
