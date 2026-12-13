import { Metadata } from "next";
import { getCanonicalUrl } from "./getCanonicalUrl";
import { getRobotsMetadata } from "./getRobotsMetadata";
import { SITE_URL } from "@/lib/siteUrl";
import { getLanguageAlternates } from "./getMetadataFromSanity";

export function getDefaultMetadata(path: string = "/"): Metadata {
  const canonicalUrl = getCanonicalUrl(path);

  return {
    title:
      "Voksbehandling og kosmetolog i Horsens | Boulevard",
    description:
      "Voks og kosmetolog i Horsens: voksbehandling af hele kroppen, ansigtsrens, peeling og hydrafacial. Også negle, bryn og vipper. Book online.",
    robots: getRobotsMetadata(path),
    alternates: {
      canonical: canonicalUrl,
      languages: getLanguageAlternates(path),
    },
    openGraph: {
      title:
        "Voksbehandling og kosmetolog i Horsens | Boulevard",
      description:
        "Voks og kosmetolog i Horsens: voksbehandling af hele kroppen, ansigtsrens, peeling og hydrafacial. Også negle, bryn og vipper. Book online.",
      images: [
        {
          url: `${SITE_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: "Boulevard Beauty Salon",
        },
      ],
      type: "website",
      locale: "da_DK",
      siteName: "Boulevard Beauty Salon",
    },
  };
}
