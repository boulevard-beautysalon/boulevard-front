import Hero from "@/components/articlePage/hero/Hero";
import { BLOG_POST_BY_SLUG_QUERY, ALL_BLOG_POSTS_QUERY } from "@/lib/queries";
import { BlogPost } from "@/types/blogPost";
import { fetchSanityData } from "@/utils/fetchSanityData";
import Faq from "@/components/shared/faq/Faq";
import ContentSection from "@/components/articlePage/contentSection/ContentSection";
import Container from "@/components/shared/container/Container";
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
import { localizePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { toBlogCards } from "@/utils/toBlogCards";
import { notFound } from "next/navigation";
import { redirectToExistingLanguage } from "@/utils/redirectToExistingLanguage";

type ArticlePageProps = PageProps<"/[lang]/blog/[article]">;

// Without this every visit renders the article on the server. The empty list
// means: build an article on its first visit, then serve it from the cache.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { article, lang: rawLang } = await params;
  const lang = toLocale(rawLang);

  return getDynamicPageMetadata({
    query: BLOG_POST_BY_SLUG_QUERY,
    queryParams: {
      slug: article,
    },
    lang,
    path: localizePath(`/blog/${article}`, lang),
    pathForSlug: (slug) => `/blog/${slug}`,
    ogType: "article",
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { article, lang: rawLang } = await params;
  const lang = toLocale(rawLang);
  const t = getDictionary(lang);

  const currentArticle = await fetchSanityData<BlogPost>(
    BLOG_POST_BY_SLUG_QUERY,
    {
      slug: article,
      lang,
    },
  );

  const blogPosts = await fetchSanityData<BlogPost[]>(ALL_BLOG_POSTS_QUERY, { lang });

  if (!currentArticle) {
    await redirectToExistingLanguage("blogPost", article, lang, (s) => `/blog/${s}`);
    notFound();
  }

  const { heroTitle, slug } = currentArticle;

  // Same rubric first, never the current article.
  const relatedPosts = toBlogCards(blogPosts)
    .filter((post) => post.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.category === currentArticle.category) -
        Number(a.category === currentArticle.category),
    );

  const schemaJson = await getDynamicPageSchemaJson(BLOG_POST_BY_SLUG_QUERY, {
    slug: article,
    lang,
  });

  const breadcrumbSteps = [
    { label: t.breadcrumbs.home, href: localizePath("/", lang) },
    {
      label: t.breadcrumbs.blog,
      href: localizePath("/blog", lang),
    },
    {
      label: heroTitle,
      href: localizePath(`/blog/${slug}`, lang),
    },
  ];

  return (
    <>
      <ArticleSchema article={currentArticle} />
      <SchemaJson schemaJson={schemaJson} />
      <FaqSchema faqItems={currentArticle.faq?.items} id="article-faq-schema" />
      <>
        <Hero article={currentArticle} />
        <Breadcrumbs
          steps={breadcrumbSteps}
          currentPath={localizePath(`/blog/${slug}`, lang)}
          className="pb-6 lg:pb-8"
        />
        <Container className="lg:flex gap-8 lg:pb-20">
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
      </>
    </>
  );
}
