import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { redirectToExistingLanguage } from "@/utils/redirectToExistingLanguage";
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
import { localizePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

type ServicePageProps = PageProps<"/[lang]/[servicePage]">;

// Pages created later in Sanity render on first request and are then cached.
export const dynamicParams = true;

export async function generateStaticParams({
  params,
}: {
  params: { lang: string } | Promise<{ lang: string }>;
}) {
  const { lang } = await Promise.resolve(params);
  const pages = await fetchSanityData<{ slug: string; language: string }[]>(
    SERVICE_PAGE_SLUGS_QUERY,
  ).catch(() => []);
  return (pages || [])
    .filter((page) => page.language === lang)
    .map((page) => ({ servicePage: page.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { servicePage, lang: rawLang } = await params;
  const lang = toLocale(rawLang);
  const page = await fetchSanityData<ServicePage | null>(
    SERVICE_PAGE_BY_SLUG_QUERY,
    { slug: servicePage, lang },
  ).catch(() => null);

  if (!page) return { robots: { index: false, follow: true } };

  const path = localizePath(`/${page.slug}`, lang);
  const languagePaths: Partial<Record<"da" | "en", string>> = { [lang]: path };
  if (page.translation?.slug) {
    languagePaths[page.translation.language] = localizePath(
      `/${page.translation.slug}`,
      page.translation.language,
    );
  }

  // Fall back to the page's own H1/intro, never the homepage title.
  return getMetadataFromSanity({
    seo: page.seo,
    path,
    lang,
    languagePaths,
    defaultTitle: `${page.title} | Boulevard Beauty Salon`,
    defaultDescription: page.intro.slice(0, 160),
  });
}

export default async function ServiceLandingPage({ params }: ServicePageProps) {
  const { servicePage, lang: rawLang } = await params;
  const lang = toLocale(rawLang);
  const t = getDictionary(lang);

  const page = await fetchSanityData<ServicePage | null>(
    SERVICE_PAGE_BY_SLUG_QUERY,
    { slug: servicePage, lang },
  ).catch(() => null);

  if (!page) {
    await redirectToExistingLanguage("servicePage", servicePage, lang, (s) => `/${s}`);
    notFound();
  }

  const workingHours = await getWorkingHours().catch(() => null);
  const hoursLine = workingHours
    ? formatWorkingHoursDisplay(workingHours)
    : undefined;

  const breadcrumbSteps = [
    { label: t.breadcrumbs.home, href: localizePath("/", lang) },
    { label: t.breadcrumbs.services, href: localizePath("/services", lang) },
    {
      label: page.navLabel || page.title,
      href: localizePath(`/${page.slug}`, lang),
    },
  ];

  return (
    <>
      <ServicePageSchema page={page} />
      <FaqSchema faqItems={page.faq?.items} id="service-page-faq-schema" />
      <ServicePageHero page={page} />
      <Breadcrumbs
        steps={breadcrumbSteps}
        currentPath={localizePath(`/${page.slug}`, lang)}
        className="pb-6 lg:pb-8"
      />
      <ServicePageContent page={page} hoursLine={hoursLine} />
      <Faq faq={page.faq} />
      {page.bookingButton?.url && (
        <StickyBookingButton
          href={page.bookingButton.url}
          label={page.bookingButton.label || t.nav.book}
        />
      )}
    </>
  );
}
