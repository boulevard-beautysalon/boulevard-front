import Hero from "@/components/servicesPage/hero/Hero";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import {
  SERVICES_FAQ_QUERY,
  SERVICES_PAGE_SEO_QUERY,
  SERVICES_PAGE_QUERY,
} from "@/lib/queries";
import { Service } from "@/types/service";
import type { ServicesFaq } from "@/types/faq";
import { fetchSanityData } from "@/utils/fetchSanityData";
import Services from "@/components/servicesPage/services/Services";
import { Suspense } from "react";
import Loader from "@/components/shared/loader/Loader";
import Faq from "@/components/shared/faq/Faq";
import { FaqSchema } from "@/components/shared/faq/FaqSchema";
import type { Metadata } from "next";
import { getMetadataFromSanity } from "@/utils/getMetadataFromSanity";
import type { PageSeo } from "@/types/page";
import { localizePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

const SERVICES_DEFAULT_TITLE = "Services | Boulevard Beauty Salon i Horsens";
const SERVICES_DEFAULT_DESCRIPTION =
  "Se alle behandlinger hos Boulevard Beauty Salon i Horsens: ansigtsbehandlinger, lash lamination, bryn, manicure, pedicure og voks.";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services">): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const pageData = await fetchSanityData<{ seo: PageSeo | null }>(
    SERVICES_PAGE_SEO_QUERY,
    { lang },
  ).catch((error) => {
    console.error("Failed to fetch services page metadata:", error);
    return null;
  });

  return getMetadataFromSanity({
    seo: pageData?.seo ?? null,
    path: localizePath("/services", lang),
    lang,
    defaultTitle:
      lang === "en"
        ? "Treatments in Horsens | Boulevard Beauty Salon"
        : SERVICES_DEFAULT_TITLE,
    defaultDescription:
      lang === "en"
        ? "All treatments at Boulevard Beauty Salon in Horsens: waxing, facials, lash lift, brows, manicure and pedicure. Book online."
        : SERVICES_DEFAULT_DESCRIPTION,
  });
}

export default async function ServicesPage({
  params,
}: PageProps<"/[lang]/services">) {
  const lang = toLocale((await params).lang);
  const t = getDictionary(lang);
  const breadcrumbSteps = [
    { label: t.breadcrumbs.home, href: localizePath("/", lang) },
    { label: t.breadcrumbs.services },
  ];

  const services = await fetchSanityData<Service[]>(SERVICES_PAGE_QUERY, { lang });
  const servicesFaq = await fetchSanityData<ServicesFaq>(SERVICES_FAQ_QUERY, { lang });

  return (
    <>
      <Hero />
      <Breadcrumbs
        steps={breadcrumbSteps}
        currentPath={localizePath("/services", lang)}
      />
      <Suspense fallback={<Loader />}>
        <Services services={services} />
      </Suspense>
      <FaqSchema faqItems={servicesFaq?.faq?.items} id="services-faq-schema" />
      <Suspense fallback={<Loader className="h-[425px]" />}>
        <Faq faq={servicesFaq?.faq} />
      </Suspense>
    </>
  );
}
