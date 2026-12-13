import { SchemaJson } from "@/components/shared/SchemaJson";
import type { BlogPost } from "@/types/blogPost";
import { postHref } from "@/utils/blogPostLang";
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

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${currentUrl}#article`,
    headline: article.heroTitle,
    description: article.heroDescription,
    image: imageUrl,
    datePublished: publishedAt,
    dateModified: modifiedAt,
    author: {
      "@id": SCHEMA_IDS.organization,
    },
    publisher: {
      "@id": SCHEMA_IDS.organization,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": currentUrl,
    },
  } as const;

  return <SchemaJson schemaJson={schema} />;
}
