import { permanentRedirect } from "next/navigation";
import { SLUG_IN_ANY_LANGUAGE_QUERY } from "@/lib/queries";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { localizePath, toLocale, type Locale } from "@/i18n/config";

type Found = {
  slug: string;
  language: string;
  translation?: { slug: string; language: string } | null;
};

/**
 * Called when a slug has no document in the requested language. If the slug
 * exists in the other language, send the visitor to its translation in the
 * requested language when there is one, otherwise to the existing page.
 * Returns normally (so the caller can 404) when the slug exists nowhere.
 */
export async function redirectToExistingLanguage(
  type: "blogPost" | "servicePage",
  slug: string,
  lang: Locale,
  toPath: (slug: string) => string,
): Promise<void> {
  const found = await fetchSanityData<Found | null>(SLUG_IN_ANY_LANGUAGE_QUERY, {
    type,
    slug,
  }).catch(() => null);
  if (!found) return;

  const target =
    found.translation && toLocale(found.translation.language) === lang
      ? { slug: found.translation.slug, lang }
      : { slug: found.slug, lang: toLocale(found.language) };

  permanentRedirect(localizePath(toPath(target.slug), target.lang));
}
