import Link from "next/link";
import type { BlogPost } from "@/types/blogPost";
import {
  BLOG_CATEGORY_PARAM,
  getBlogCategory,
} from "@/constants/blogCategories";
import { calculateReadingTime } from "@/utils/calculateReadingTime";

function formatDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("da-DK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Rubric, author, dates and reading time under the article breadcrumbs. */
export default function ArticleMeta({ article }: { article: BlogPost }) {
  const category = getBlogCategory(article.category);
  const published = formatDate(article.createdAt);
  const updated = formatDate(article.updatedAt);
  const minutes = calculateReadingTime(article);

  return (
    <div className="mb-8 lg:mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] lg:text-[14px] leading-[140%] text-black/70">
      {category && (
        <Link
          href={`/blog?${BLOG_CATEGORY_PARAM}=${category.value}`}
          className="rounded-full bg-black px-3.5 py-1.5 text-beige text-[12px] uppercase tracking-[0.06em] hover:bg-brown transition-colors"
        >
          {category.label}
        </Link>
      )}
      <span>Af Boulevard Beauty Salon, Horsens</span>
      {published && (
        <span>
          Udgivet <time dateTime={article.createdAt}>{published}</time>
        </span>
      )}
      {updated && updated !== published && (
        <span>
          Opdateret <time dateTime={article.updatedAt}>{updated}</time>
        </span>
      )}
      <span>{minutes} min læsning</span>
    </div>
  );
}
