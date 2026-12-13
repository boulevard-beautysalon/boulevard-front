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
  whatIsTitle?: string;
  whatIs?: string;
  steps?: string[];
  aftercare?: string[];
  whyUs?: string[];
  body?: PortableTextBlock[];
  faq?: FaqSection;
  relatedServices?: ServicePageLink[];
  relatedPosts?: { heroTitle: string; slug: string }[];
  updatedAt?: string;
  seo?: PageSeo | null;
}
