import type { BlogPost, BlogPostContentBlock } from "@/types/blogPost";
import { headingId } from "@/utils/headingId";
import { postT } from "@/utils/blogPostLang";

interface TableOfContentsProps {
  article: BlogPost;
}

export function getArticleHeadings(article: BlogPost) {
  return (article.content || [])
    .filter(
      (item): item is BlogPostContentBlock =>
        item._type === "block" && (item as BlogPostContentBlock).style === "h2",
    )
    .map((block) => {
      const text = (block.children || [])
        .map((c) => c.text)
        .join("")
        .trim();
      return { text, id: headingId(text) };
    })
    .filter((h) => h.text && !/^(læs også|read also)$/i.test(h.text));
}

/** Numbered "Indhold" list of the article's H2s, placed above the body. */
export default function TableOfContents({ article }: TableOfContentsProps) {
  const headings = getArticleHeadings(article);
  const t = postT(article);
  if (headings.length < 3) return null;

  return (
    <nav
      aria-label={t.blog.toc}
      className="mb-12 lg:mb-16 rounded-[18px] border border-black/15 bg-white/40 p-6 lg:p-8"
    >
      <p className="mb-4 font-evolenta text-[18px] lg:text-[20px] uppercase leading-[120%]">
        {t.blog.toc}
      </p>
      <ol className="flex flex-col gap-2.5 list-decimal pl-5 marker:text-brown">
        {headings.map((h) => (
          <li key={h.id} className="pl-1">
            <a
              href={`#${h.id}`}
              className="text-[15px] lg:text-[16px] leading-[140%] underline-offset-4 hover:underline"
            >
              {h.text}
            </a>
          </li>
        ))}
        <li className="pl-1">
          <a
            href="#faq"
            className="text-[15px] lg:text-[16px] leading-[140%] underline-offset-4 hover:underline"
          >
            {t.blog.faq}
          </a>
        </li>
      </ol>
    </nav>
  );
}
