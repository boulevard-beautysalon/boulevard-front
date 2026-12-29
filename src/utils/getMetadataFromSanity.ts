import { Metadata } from "next";
import { PageSeo } from "@/types/page";
import { getCanonicalUrl } from "./getCanonicalUrl";
import { urlForSanityImage } from "./getUrlForSanityImage";
import { getRobotsMetadata } from "./getRobotsMetadata";
import { SITE_URL } from "@/lib/siteUrl";
import {
  DEFAULT_LOCALE,
  OG_LOCALE,
  localizePath,
  stripLocale,
  type Locale,
} from "@/i18n/config";

/**
 * hreflang alternates. `paths` maps each language that has this page to its public path;
 * when omitted, the page is assumed to exist in both languages at the same (localized) path.
 */
export function getLanguageAlternates(
  path: string,
  paths?: Partial<Record<Locale, string>>,
): Record<string, string> {
  const base = stripLocale(path);
  const da = paths ? paths.da : localizePath(base, "da");
  const en = paths ? paths.en : localizePath(base, "en");
  const out: Record<string, string> = {};
  if (da) out["da-DK"] = getCanonicalUrl(da);
  if (en) out["en"] = getCanonicalUrl(en);
  const xDefault = da || en;
  if (xDefault) out["x-default"] = getCanonicalUrl(xDefault);
  return out;
}

interface GetMetadataFromSanityParams {
  seo: PageSeo | null | undefined;
  path: string;
  defaultTitle?: string;
  defaultDescription?: string;
  lang?: Locale;
  /** Public paths of this page per language (for hreflang). Omit = same path in both languages. */
  languagePaths?: Partial<Record<Locale, string>>;
  /** Open Graph type: "article" for blog posts, "website" for everything else. */
  ogType?: "website" | "article";
}

export function getMetadataFromSanity({
  seo,
  path,
  defaultTitle = "Voksbehandling og kosmetolog i Horsens | Boulevard",
  defaultDescription,
  lang = DEFAULT_LOCALE,
  languagePaths,
  ogType = "website",
}: GetMetadataFromSanityParams): Metadata {
  defaultDescription ??=
    lang === "en"
      ? "Waxing and facials in Horsens: full body wax, deep cleansing, peels and HydraFacial. Also manicure, brows and lashes. Book online at Boulevard."
      : "Voks og kosmetolog i Horsens: voksbehandling af hele kroppen, ansigtsrens, peeling og hydrafacial. Også negle, bryn og vipper. Book online.";
  if (lang === "en" && defaultTitle === "Voksbehandling og kosmetolog i Horsens | Boulevard") {
    defaultTitle = "Waxing and facials in Horsens | Boulevard Beauty Salon";
  }
  const canonicalUrl = getCanonicalUrl(path);
  const metaTitle = seo?.metaTitle || defaultTitle;
  const metaDescription = seo?.metaDescription || defaultDescription;

  let keywords: string[] | undefined;
  if (seo?.keywords) {
    if (Array.isArray(seo.keywords)) {
      keywords = seo.keywords.length > 0 ? seo.keywords : undefined;
    } else if (typeof seo.keywords === "string") {
      const parsedKeywords = seo.keywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter((keyword) => keyword.length > 0);
      keywords = parsedKeywords.length > 0 ? parsedKeywords : undefined;
    }
  }

  let ogImageUrl: string | undefined;
  if (seo?.opengraphImage) {
    const ogImage = urlForSanityImage(seo.opengraphImage)
      .width(1200)
      .height(630)
      .fit("fill")
      .url();
    ogImageUrl = ogImage;
  } else {
    ogImageUrl = `${SITE_URL}/opengraph-image.jpg`;
  }

  const metadata: Metadata = {
    title: metaTitle,
    description: metaDescription,
    keywords,
    robots: getRobotsMetadata(path),
    alternates: {
      canonical: canonicalUrl,
      languages: getLanguageAlternates(path, languagePaths),
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: seo?.opengraphImage?.alt || metaTitle,
        },
      ],
      type: ogType,
      locale: OG_LOCALE[lang],
      siteName: "Boulevard Beauty Salon",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [ogImageUrl],
    },
  };

  return metadata;
}
