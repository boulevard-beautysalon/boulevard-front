import Hero from "@/components/articlePage/hero/Hero";
import { BLOG_POST_BY_SLUG_QUERY, ALL_BLOG_POSTS_QUERY } from "@/lib/queries";
import { BlogPost } from "@/types/blogPost";
import { fetchSanityData } from "@/utils/fetchSanityData";
import Faq from "@/components/shared/faq/Faq";
import ContentSection from "@/components/articlePage/contentSection/ContentSection";
import Container from "@/components/shared/container/Container";
import { Suspense } from "react";
import Loader from "@/components/shared/loader/Loader";
import RecommendedPostsMobile from "@/components/articlePage/recommendedPosts/RecommendedPostsMobile";
import RecommendedPostsDesktop from "@/components/articlePage/recommendedPosts/RecommendedPostsDesktop";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import { Metadata } from "next";
import { getDynamicPageMetadata } from "@/utils/getDynamicPageMetadata";
import { SchemaJson } from "@/components/shared/SchemaJson";
import { getDynamicPageSchemaJson } from "@/utils/getDynamicPageSchemaJson";
import { ArticleSchema } from "@/components/articlePage/ArticleSchema";
import { FaqSchema } from "@/components/shared/faq/FaqSchema";
import ArticleMeta from "@/components/articlePage/meta/ArticleMeta";
import RelatedServiceBox from "@/components/articlePage/meta/RelatedServiceBox";
import TableOfContents from "@/components/articlePage/toc/TableOfContents";

interface ArticlePageProps {
  params: Promise<{ article: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { article } = await params;

  return getDynamicPageMetadata({
    query: BLOG_POST_BY_SLUG_QUERY,
    queryParams: {
      slug: article,
    },
    path: `/blog/${article}`,
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { article } = await params;

  const currentArticle = await fetchSanityData<BlogPost>(
    BLOG_POST_BY_SLUG_QUERY,
    {
      slug: article,
    },
  );

  const blogPosts = await fetchSanityData<BlogPost[]>(ALL_BLOG_POSTS_QUERY);

  if (!currentArticle) {
    return null;
  }

  const { heroTitle, slug } = currentArticle;

  // Same rubric first, never the current article.
  const relatedPosts = (blogPosts || [])
    .filter((post) => post.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.category === currentArticle.category) -
        Number(a.category === currentArticle.category),
    );

  const schemaJson = await getDynamicPageSchemaJson(BLOG_POST_BY_SLUG_QUERY, {
    slug: article,
  });

  const breadcrumbSteps = [
    { label: "Hjem", href: "/" },
    {
      label: "Blog",
      href: "/blog",
    },
    {
      label: heroTitle,
      href: `/blog/${slug}`,
    },
  ];

  return (
    <>
      <ArticleSchema article={currentArticle} />
      <SchemaJson schemaJson={schemaJson} />
      <FaqSchema faqItems={currentArticle.faq?.items} id="article-faq-schema" />
      <Suspense fallback={<Loader />}>
        <Hero article={currentArticle} />
        <Breadcrumbs
          steps={breadcrumbSteps}
          currentPath={`/blog/${slug}`}
          className="pb-6 lg:pb-8"
        />
        <Container className="lg:flex gap-8 lg:pb-30">
          <div className="min-w-0 flex-1">
            <ArticleMeta article={currentArticle} />
            <TableOfContents article={currentArticle} />
            {currentArticle.content && (
              <ContentSection article={currentArticle} />
            )}
            <RelatedServiceBox article={currentArticle} />
          </div>
          <div className="hidden lg:block w-80 shrink-0">
            <RecommendedPostsDesktop
              posts={relatedPosts}
              uniqueKey={`blog-${currentArticle.slug}-recommended-posts-mobile`}
            />
          </div>
        </Container>
        <div className="lg:hidden">
          <RecommendedPostsMobile
            posts={relatedPosts}
            uniqueKey={`blog-${currentArticle.slug}-recommended-posts-mobile`}
          />
        </div>
        {currentArticle.faq && <Faq faq={currentArticle.faq} />}
      </Suspense>
    </>
  );
}
