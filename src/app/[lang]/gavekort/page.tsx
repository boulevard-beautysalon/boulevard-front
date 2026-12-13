import Hero from "@/components/gavekortPage/Hero";
import Intro from "@/components/gavekortPage/Intro";
import Cards from "@/components/gavekortPage/Cards";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import Faq from "@/components/shared/faq/Faq";
import { FaqSchema } from "@/components/shared/faq/FaqSchema";
import { JsonLd } from "@/components/shared/JsonLd";
import { SCHEMA_IDS, SITE_URL } from "@/lib/siteUrl";
import { GIFT_CARDS_QUERY } from "@/lib/queries";
import { fetchSanityData } from "@/utils/fetchSanityData";
import type { GiftCard } from "@/types/giftCard";
import type { FaqItem } from "@/types/faq";
import type { Metadata } from "next";
import { getCanonicalUrl } from "@/utils/getCanonicalUrl";
import { getRobotsMetadata } from "@/utils/getRobotsMetadata";
import { permanentRedirect } from "next/navigation";

const GAVEKORT_FAQ_ITEMS: FaqItem[] = [
  {
    _key: "faq-validity",
    question: "Hvor længe er gavekortet gyldigt?",
    answer: "12 måneder fra købsdatoen.",
  },
  {
    _key: "faq-delivery",
    question: "Hvordan modtager jeg gavekortet?",
    answer: "På e-mail straks efter betaling.",
  },
  {
    _key: "faq-coverage",
    question: "Kan det bruges på alle behandlinger?",
    answer: "Ja, gavekortet kan bruges til alle behandlinger i salonen Boulevard.",
  },
  {
    _key: "faq-refund",
    question: "Kan jeg få pengene tilbage?",
    answer: "Nej, gavekort refunderes ikke.",
  },
];

const GAVEKORT_TITLE = "Gavekort | Boulevard Beauty Salon i Horsens";
const GAVEKORT_DESCRIPTION =
  "Køb gavekort til Boulevard Beauty Salon i Horsens. Vælg beløb, betal online og modtag gavekortet på e-mail med det samme.";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = getCanonicalUrl("/gavekort");

  return {
    title: GAVEKORT_TITLE,
    description: GAVEKORT_DESCRIPTION,
    robots: getRobotsMetadata("/gavekort"),
    alternates: {
      canonical,
      languages: {
        "da-DK": canonical,
        "x-default": canonical,
      },
    },
    openGraph: {
      title: GAVEKORT_TITLE,
      description: GAVEKORT_DESCRIPTION,
      url: canonical,
      type: "website",
      locale: "da_DK",
      siteName: "Boulevard Beauty Salon",
    },
  };
}

export default async function GavekortPage({
  params,
}: PageProps<"/[lang]/gavekort">) {
  // Gift cards are sold in Danish only for now; /en/gavekort goes to the Danish page.
  if ((await params).lang === "en") permanentRedirect("/gavekort");

  const breadcrumbSteps = [
    { label: "Hjem", href: "/" },
    { label: "Gavekort" },
  ];

  const cards = await fetchSanityData<GiftCard[]>(GIFT_CARDS_QUERY).catch(
    () => [],
  );

  // Product + Offer markup: each gift card amount is an offer in DKK, sold by
  // the salon, delivered by e-mail. No ratings here (own reviews may not be
  // marked up on the seller's own site).
  const offers = cards
    .filter((card) => card.amount > 0)
    .map((card) => ({
      "@type": "Offer",
      name: `Gavekort ${card.amount} kr.`,
      price: card.amount,
      priceCurrency: "DKK",
      availability: "https://schema.org/InStock",
      url: card.stripeCheckoutUrl || `${SITE_URL}/gavekort`,
      seller: { "@id": SCHEMA_IDS.localBusiness },
    }));
  const productSchema = offers.length
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${SITE_URL}/gavekort#product`,
        name: "Gavekort til Boulevard Beauty Salon",
        description: GAVEKORT_DESCRIPTION,
        image: `${SITE_URL}/images/gavekortPage/design/gift-front.webp`,
        brand: { "@type": "Brand", name: "Boulevard Beauty Salon" },
        category: "Gift card",
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "DKK",
          lowPrice: Math.min(...offers.map((o) => o.price)),
          highPrice: Math.max(...offers.map((o) => o.price)),
          offerCount: offers.length,
          offers,
        },
      }
    : null;

  return (
    <>
      <JsonLd id="gavekort-product-schema" data={productSchema} />
      <Hero />
      <Breadcrumbs
        steps={breadcrumbSteps}
        currentPath="/gavekort"
        className="!pb-0 lg:!pb-0"
      />
      <Intro />
      <Cards cards={cards} />
      <FaqSchema faqItems={GAVEKORT_FAQ_ITEMS} id="gavekort-faq-schema" />
      <Faq faq={{ items: GAVEKORT_FAQ_ITEMS }} />
    </>
  );
}
