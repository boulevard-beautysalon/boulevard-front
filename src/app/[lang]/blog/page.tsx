import Hero from "@/components/blogPage/hero/Hero";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import { Suspense } from "react";
import Loader from "@/components/shared/loader/Loader";
import BlogList from "@/components/blogPage/blogList/BlogList";
import { ALL_BLOG_POSTS_QUERY } from "@/lib/queries";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { BlogPost } from "@/types/blogPost";
import type { Metadata } from "next";
import { getMetadataFromSanity } from "@/utils/getMetadataFromSanity";
import { localizePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

const BLOG_DEFAULT_TITLE = "Blog | Boulevard Beauty Salon i Horsens";
const BLOG_DEFAULT_DESCRIPTION =
  "Læs vores nyeste artikler om hudpleje, behandlinger og skønhedsrutiner fra Boulevard Beauty Salon i Horsens.";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  return getMetadataFromSanity({
    seo: null,
    path: localizePath("/blog", lang),
    lang,
    defaultTitle:
      lang === "en" ? "Blog | Boulevard Beauty Salon in Horsens" : BLOG_DEFAULT_TITLE,
    defaultDescription:
      lang === "en"
        ? "Articles about skincare, waxing, nails, brows and lashes from Boulevard Beauty Salon in Horsens."
        : BLOG_DEFAULT_DESCRIPTION,
  });
}

export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const lang = toLocale((await params).lang);
  const t = getDictionary(lang);
  const breadcrumbSteps = [
    { label: t.breadcrumbs.home, href: localizePath("/", lang) },
    { label: t.breadcrumbs.blog },
  ];

  const blogPosts = await fetchSanityData<BlogPost[]>(ALL_BLOG_POSTS_QUERY, { lang });

  return (
    <>
      <Hero />
      <Breadcrumbs
        steps={breadcrumbSteps}
        currentPath={localizePath("/blog", lang)}
        className="pb-6 lg:pb-8"
      />
      <Suspense fallback={<Loader />}>
        <BlogList blogPosts={blogPosts} />
      </Suspense>
    </>
  );
}
