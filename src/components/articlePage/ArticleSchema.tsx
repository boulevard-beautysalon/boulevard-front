import { SchemaJson } from "@/components/shared/SchemaJson";
import type { BlogPost } from "@/types/blogPost";
import { getLocalizedCategory, postHref, postLang } from "@/utils/blogPostLang";
import { getBlogPostCardImageUrl } from "@/utils/getBlogPostImageUrl";

import { SCHEMA_IDS, SITE_URL } from "@/lib/siteUrl";

function toAbsoluteUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const normalizedPath = url.startsWith("/") ? url : `/${url}`;
  return `${SITE_URL}${normalizedPath}`;
}

interface ArticleSchemaProps {
  article: BlogPost;
}

export function ArticleSchema({ article }: ArticleSchemaProps) {
  const currentUrl = toAbsoluteUrl(postHref(article));
  const imageUrl = toAbsoluteUrl(getBlogPostCardImageUrl(article));
  const publishedAt = article.createdAt || new Date().toISOString();
  const modifiedAt = article.updatedAt || publishedAt;

  const lang = postLang(article);
  const category = getLocalizedCategory(article.category, lang);
  const plainText = (article.content || [])
    .flatMap((block) =>
      block._type === "block" && "children" in block
        ? block.children.map((child) => child.text || "")
        : [],
    )
    .join(" ");
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  // BlogPosting built automatically for every post from its Sanity data.
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${currentUrl}#article`,
    headline: article.heroTitle,
    description: article.seo?.metaDescription || article.heroDescription,
    image: [imageUrl],
    inLanguage: lang === "en" ? "en" : "da-DK",
    datePublished: publishedAt,
    dateModified: modifiedAt,
    ...(category ? { articleSection: category.label } : {}),
    ...(wordCount ? { wordCount } : {}),
    url: currentUrl,
    author: {
      "@type": "Organization",
      "@id": SCHEMA_IDS.organization,
      name: "Boulevard Beauty Salon",
      url: SITE_URL,
    },
    publisher: {
      "@id": SCHEMA_IDS.organization,
    },
    isPartOf: {
      "@type": "Blog",
      "@id": `${SITE_URL}${lang === "en" ? "/en" : ""}/blog#blog`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": currentUrl,
    },
  } as const;

  return <SchemaJson schemaJson={schema} />;
}
