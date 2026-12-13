import type { BlogPost } from "@/types/blogPost";
import { localizePath, toLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getBlogCategory } from "@/constants/blogCategories";

/** Language of a blog post (documents without `language` are Danish). */
export function postLang(post: Pick<BlogPost, "language">): Locale {
  return toLocale(post.language);
}

/** Dictionary for the post's language (works in server and client trees). */
export function postT(post: Pick<BlogPost, "language">) {
  return getDictionary(postLang(post));
}

/** /blog/slug or /en/blog/slug. */
export function postHref(post: Pick<BlogPost, "language" | "slug">): string {
  return localizePath(`/blog/${post.slug}`, postLang(post));
}

/** Rubric with label and service link in the given language. */
export function getLocalizedCategory(value: string | null | undefined, lang: Locale) {
  const category = getBlogCategory(value);
  if (!category) return undefined;
  const texts = getDictionary(lang).blog.categories[category.value];
  return {
    value: category.value,
    label: texts?.label ?? category.label,
    serviceLabel: texts?.serviceLabel ?? category.serviceLabel,
    // Service pages exist in Danish only for now, so English articles link to
    // the Danish page (an /en/<slug> link would 404). Switch to servicePathEn
    // once English service pages are published in Sanity.
    servicePath: category.servicePath,
  };
}
