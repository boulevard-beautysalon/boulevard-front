import { JsonLd } from "@/components/shared/JsonLd";
import { SCHEMA_IDS, SITE_URL } from "@/lib/siteUrl";
import type { ServicePage } from "@/types/servicePage";
import { getLowestPrice } from "@/utils/formatServicePrice";

interface ServicePageSchemaProps {
  page: ServicePage;
}

/** Service + Offer (lowest "fra" price in DKK). Breadcrumbs and FAQPage come from their own components. */
export function ServicePageSchema({ page }: ServicePageSchemaProps) {
  const url = `${SITE_URL}/${page.slug}`;
  const lowestPrice = getLowestPrice(page.priceTable);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: page.title,
    serviceType: page.navLabel || page.title,
    description: page.intro,
    url,
    provider: { "@id": SCHEMA_IDS.localBusiness },
    areaServed: { "@type": "City", name: "Horsens" },
    ...(lowestPrice !== null && {
      offers: {
        "@type": "Offer",
        priceCurrency: "DKK",
        price: lowestPrice,
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "DKK",
          minPrice: lowestPrice,
        },
        url: page.bookingButton?.url || url,
        availability: "https://schema.org/InStock",
      },
    }),
  };

  return <JsonLd id="service-schema" data={schema} />;
}
