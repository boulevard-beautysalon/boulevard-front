import Link from "next/link";
import type { BlogPost } from "@/types/blogPost";
import { getLocalizedCategory, postLang, postT } from "@/utils/blogPostLang";

/** "{t.blog.relatedTreatment}
" link from an article to its service page (internal linking). */
export default function RelatedServiceBox({ article }: { article: BlogPost }) {
  const t = postT(article);
  const category = getLocalizedCategory(article.category, postLang(article));
  if (!category) return null;

  return (
    <aside className="mt-14 lg:mt-20 rounded-[18px] bg-black text-beige p-6 lg:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
      <div>
        <p className="mb-2 text-[12px] uppercase tracking-[0.08em] opacity-70">
          {t.blog.relatedLabel}
        </p>
        <p className="font-evolenta text-[22px] lg:text-[28px] uppercase leading-[120%]">
          {category.serviceLabel}
        </p>
        <p className="mt-2 text-[14px] opacity-80">
          {t.blog.relatedText}
        </p>
      </div>
      <Link
        href={category.servicePath}
        className="shrink-0 rounded-full bg-beige text-black px-7 py-4 text-[14px] uppercase text-center hover:bg-white transition-colors"
      >
        {t.blog.seeTreatment}
      </Link>
    </aside>
  );
}
