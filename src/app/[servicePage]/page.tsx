import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import Faq from "@/components/shared/faq/Faq";
import { FaqSchema } from "@/components/shared/faq/FaqSchema";
import ServicePageHero from "@/components/servicePage/ServicePageHero";
import ServicePageContent from "@/components/servicePage/ServicePageContent";
import { ServicePageSchema } from "@/components/servicePage/ServicePageSchema";
import StickyBookingButton from "@/components/servicePage/StickyBookingButton";
import {
  SERVICE_PAGE_BY_SLUG_QUERY,
  SERVICE_PAGE_SLUGS_QUERY,
} from "@/lib/queries";
import type { ServicePage } from "@/types/servicePage";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { formatWorkingHoursDisplay } from "@/utils/formatWorkingHoursDisplay";
import { getMetadataFromSanity } from "@/utils/getMetadataFromSanity";
import { getWorkingHours } from "@/utils/getWorkingHours";

interface ServicePageProps {
  params: Promise<{ servicePage: string }>;
}

// Pages created later in Sanity render on first request and are then cached.
export const dynamicParams = true;

export async function generateStaticParams() {
  const pages = await fetchSanityData<{ slug: string }[]>(
    SERVICE_PAGE_SLUGS_QUERY,
  ).catch(() => []);
  return (pages || []).map((page) => ({ servicePage: page.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { servicePage } = await params;
  const page = await fetchSanityData<ServicePage | null>(
    SERVICE_PAGE_BY_SLUG_QUERY,
    { slug: servicePage },
  ).catch(() => null);

  if (!page) return { robots: { index: false, follow: true } };

  // Fall back to the page's own H1/intro, never the homepage title.
  return getMetadataFromSanity({
    seo: page.seo,
    path: `/${page.slug}`,
    defaultTitle: `${page.title} | Boulevard Beauty Salon`,
    defaultDescription: page.intro.slice(0, 160),
  });
}

export default async function ServiceLandingPage({ params }: ServicePageProps) {
  const { servicePage } = await params;

  const page = await fetchSanityData<ServicePage | null>(
    SERVICE_PAGE_BY_SLUG_QUERY,
    { slug: servicePage },
  ).catch(() => null);

  if (!page) notFound();

  const workingHours = await getWorkingHours().catch(() => null);
  const hoursLine = workingHours
    ? formatWorkingHoursDisplay(workingHours)
    : undefined;

  const breadcrumbSteps = [
    { label: "Hjem", href: "/" },
    { label: "Services", href: "/services" },
    { label: page.navLabel || page.title, href: `/${page.slug}` },
  ];

  return (
    <>
      <ServicePageSchema page={page} />
      <FaqSchema faqItems={page.faq?.items} id="service-page-faq-schema" />
      <ServicePageHero page={page} />
      <Breadcrumbs
        steps={breadcrumbSteps}
        currentPath={`/${page.slug}`}
        className="pb-6 lg:pb-8"
      />
      <ServicePageContent page={page} hoursLine={hoursLine} />
      <Faq faq={page.faq} />
      {page.bookingButton?.url && (
        <StickyBookingButton
          href={page.bookingButton.url}
          label={page.bookingButton.label || "Book tid"}
        />
      )}
    </>
  );
}
