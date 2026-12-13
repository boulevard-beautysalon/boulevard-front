import Link from "next/link";
import type { BlogPost } from "@/types/blogPost";
import { BLOG_CATEGORY_PARAM } from "@/constants/blogCategories";
import { localizePath } from "@/i18n/config";
import { getLocalizedCategory, postLang, postT } from "@/utils/blogPostLang";
import { calculateReadingTime } from "@/utils/calculateReadingTime";

function formatDate(value: string | undefined, locale: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Rubric, author, dates and reading time under the article breadcrumbs. */
export default function ArticleMeta({ article }: { article: BlogPost }) {
  const lang = postLang(article);
  const t = postT(article);
  const category = getLocalizedCategory(article.category, lang);
  const published = formatDate(article.createdAt, t.dateLocale);
  const updated = formatDate(article.updatedAt, t.dateLocale);
  const minutes = calculateReadingTime(article);

  return (
    <div className="mb-8 lg:mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] lg:text-[14px] leading-[140%] text-black/70">
      {category && (
        <Link
          href={localizePath(`/blog?${BLOG_CATEGORY_PARAM}=${category.value}`, lang)}
          className="rounded-full bg-black px-3.5 py-1.5 text-beige text-[12px] uppercase tracking-[0.06em] hover:bg-brown transition-colors"
        >
          {category.label}
        </Link>
      )}
      <span>{t.blog.by}</span>
      {published && (
        <span>
          {t.blog.published} <time dateTime={article.createdAt}>{published}</time>
        </span>
      )}
      {updated && updated !== published && (
        <span>
          {t.blog.updated} <time dateTime={article.updatedAt}>{updated}</time>
        </span>
      )}
      <span>{minutes} {t.blog.minRead}</span>
    </div>
  );
}
