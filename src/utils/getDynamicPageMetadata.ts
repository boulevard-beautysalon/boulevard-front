import { Metadata } from "next";
import { getMetadataFromSanity } from "./getMetadataFromSanity";
import { getDefaultMetadata } from "./getDefaultMetadata";
import { fetchSanityData } from "./fetchSanityData";
import { PageSeo } from "@/types/page";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";

type Translation = { slug: string; language: Locale } | null | undefined;

interface DynamicPageMetadataOptions {
  query: string;
  queryParams: Record<string, unknown>;
  /** Public path of this page in its language (e.g. "/en/blog/foo"). */
  path: string;
  lang?: Locale;
  /** Builds the un-prefixed path of a document from its slug (e.g. s => `/blog/${s}`). */
  pathForSlug?: (slug: string) => string;
  defaultTitle?: string;
  defaultDescription?: string;
  ogType?: "website" | "article";
}

export async function getDynamicPageMetadata({
  query,
  queryParams,
  path,
  lang = DEFAULT_LOCALE,
  pathForSlug,
  defaultTitle,
  defaultDescription,
  ogType,
}: DynamicPageMetadataOptions): Promise<Metadata> {
  try {
    const pageData = await fetchSanityData<{
      seo: PageSeo | null;
      translation?: Translation;
    }>(query, { lang, ...queryParams });

    // hreflang: this page + its translation (if one exists).
    const languagePaths: Partial<Record<Locale, string>> = { [lang]: path };
    const tr = pageData?.translation;
    if (tr?.slug && pathForSlug) {
      languagePaths[tr.language] = localizePath(pathForSlug(tr.slug), tr.language);
    }

    if (pageData) {
      return getMetadataFromSanity({
        seo: pageData.seo,
        path,
        lang,
        languagePaths,
        defaultTitle,
        defaultDescription,
        ogType,
      });
    }
  } catch (error) {
    console.error(`Failed to fetch metadata for ${path}:`, error);
  }

  return getDefaultMetadata(path);
}
