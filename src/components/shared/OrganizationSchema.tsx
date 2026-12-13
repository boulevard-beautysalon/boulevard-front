import { SCHEMA_IDS, SITE_URL } from "@/lib/siteUrl";
import { getWorkingHours } from "@/utils/getWorkingHours";

// Google Business Profile listing — the same place in Maps, linked via sameAs
// so Google and AI assistants tie the website and the profile together.
const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/place/?q=place_id:ChIJDcpm7ERjTEYRh8Dl_ACLe7o";

// Open Monday–Saturday (confirmed by the salon 13.12.2026). Hours come from
// Sanity ("workingHours"); the Google Business Profile uses the same hours.
const OPENING_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const DEFAULT_OPENS = "09:00";
const DEFAULT_CLOSES = "18:00";

function toTime(value: string | undefined, fallback: string): string {
  const match = value?.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return fallback;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

export async function OrganizationSchema() {
  const workingHours = await getWorkingHours().catch(() => null);
  const opens = toTime(workingHours?.from, DEFAULT_OPENS);
  const closes = toTime(workingHours?.to, DEFAULT_CLOSES);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": SCHEMA_IDS.website,
        url: SITE_URL,
        name: "Boulevard Beauty Salon",
        inLanguage: "da-DK",
        publisher: { "@id": SCHEMA_IDS.organization },
      },
      {
        "@type": "Organization",
        "@id": SCHEMA_IDS.organization,
        name: "Boulevard Beauty Salon",
        url: SITE_URL,
        email: "boulevardsalondk@gmail.com",
        vatID: "DK41088141",
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/images/logo.png`,
          width: 600,
          height: 600,
        },
        image: {
          "@type": "ImageObject",
          url: `${SITE_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
        },
        sameAs: [
          GOOGLE_MAPS_URL,
          "https://www.facebook.com/share/17Fr2f9xsW/?mibextid=wwXIfr",
          "https://www.instagram.com/boulevard.beauty_salon_/",
          "https://www.instagram.com/bodycareroom_horsens/",
        ],
      },
      {
        // BeautySalon is a LocalBusiness subtype: more precise for local search.
        "@type": "BeautySalon",
        "@id": SCHEMA_IDS.localBusiness,
        name: "Boulevard Beauty Salon",
        url: SITE_URL,
        email: "boulevardsalondk@gmail.com",
        image: `${SITE_URL}/opengraph-image.jpg`,
        logo: `${SITE_URL}/images/logo.png`,
        priceRange: "80–1500 DKK",
        currenciesAccepted: "DKK",
        parentOrganization: { "@id": SCHEMA_IDS.organization },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Kongensgade 19 st. tv",
          postalCode: "8700",
          addressLocality: "Horsens",
          addressCountry: "DK",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 55.8607,
          longitude: 9.8503,
        },
        hasMap: GOOGLE_MAPS_URL,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: OPENING_DAYS,
            opens,
            closes,
          },
        ],
        areaServed: [
          "Horsens",
          "Hedensted",
          "Skanderborg",
          "Odder",
          "Vejle",
          "Silkeborg",
          "Aarhus",
        ].map((name) => ({ "@type": "City", name })),
        knowsAbout: [
          "Voksbehandling",
          "Manicure",
          "Pedicure",
          "Lash lift",
          "Brow lamination",
          "Ansigtsbehandling",
          "Kemisk peeling",
          "Microneedling",
        ],
        sameAs: [
          GOOGLE_MAPS_URL,
          "https://www.facebook.com/share/17Fr2f9xsW/?mibextid=wwXIfr",
          "https://www.instagram.com/boulevard.beauty_salon_/",
          "https://www.instagram.com/bodycareroom_horsens/",
        ],
      },
    ],
  };

  return (
    // Plain <script> (not next/script) so the JSON-LD is in the server HTML.
    <script
      id="organization-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
}
