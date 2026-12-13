import { NextResponse } from "next/server";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { SITE_URL } from "@/lib/siteUrl";
import { SERVICE_PAGE_SLUGS_QUERY } from "@/lib/queries";
import { LEGAL_PAGES, type LegalPageKey } from "@/constants/legalPages";

type BlogPostSitemapEntry = {
  slug: string;
  language?: string;
  _updatedAt: string;
};

/** Danish pages live at /, English ones at /en. */
const withLang = (path: string, language?: string) =>
  language === "en" ? (path === "/" ? "/en" : `/en${path}`) : path;

type SitemapUrl = {
  loc: string;
  lastmod: string;
  changefreq: "weekly" | "monthly";
  priority: number;
};

const BLOG_POSTS_SITEMAP_QUERY = `*[_type == "blogPost" && defined(slug.current)]{
  "slug": slug.current,
  "language": coalesce(language, "da"),
  _updatedAt
}`;

// Real "last modified" dates for the static pages, taken from the Sanity
// documents that feed them, so lastmod only changes when content changes.
const STATIC_PAGES_LASTMOD_QUERY = `{
  "home": *[_type in ["homePageSeo", "homeFaq", "service", "teamMember", "results", "workingHours"]] | order(_updatedAt desc)[0]._updatedAt,
  "services": *[_type in ["servicesPageSeo", "servicesFaq", "service", "servicePage"]] | order(_updatedAt desc)[0]._updatedAt,
  "gavekort": *[_type == "giftCard"] | order(_updatedAt desc)[0]._updatedAt,
  "blog": *[_type == "blogPost"] | order(_updatedAt desc)[0]._updatedAt,
  "legal": {
    "about": *[_type == "legalPage" && pageKey == "about"] | order(_updatedAt desc)[0]._updatedAt,
    "privacy": *[_type == "legalPage" && pageKey == "privacy"] | order(_updatedAt desc)[0]._updatedAt,
    "cookies": *[_type == "legalPage" && pageKey == "cookies"] | order(_updatedAt desc)[0]._updatedAt,
    "terms": *[_type == "legalPage" && pageKey == "terms"] | order(_updatedAt desc)[0]._updatedAt
  }
}`;

type StaticPagesLastmod = {
  home?: string;
  services?: string;
  gavekort?: string;
  blog?: string;
  legal?: Partial<Record<LegalPageKey, string>>;
};

function toIsoDate(value?: string): string {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function generateSitemapXml(baseUrl: string, urls: SitemapUrl[]): string {
  const entries = urls
    .map((url) => {
      const normalizedLoc = url.loc.startsWith("/") ? url.loc : `/${url.loc}`;

      return `  <url>
    <loc>${baseUrl}${normalizedLoc}</loc>
    <lastmod>${toIsoDate(url.lastmod)}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

export async function GET() {
  try {
    const baseUrl = SITE_URL;
    const now = new Date().toISOString();

    const lastmod = await fetchSanityData<StaticPagesLastmod>(
      STATIC_PAGES_LASTMOD_QUERY,
    ).catch((error) => {
      console.warn("Failed to fetch lastmod dates for sitemap:", error);
      return {} as StaticPagesLastmod;
    });

    const staticPages: SitemapUrl[] = [
      { loc: "/", lastmod: lastmod?.home || now, changefreq: "weekly", priority: 1.0 },
      { loc: "/services", lastmod: lastmod?.services || now, changefreq: "monthly", priority: 0.9 },
      { loc: "/gavekort", lastmod: lastmod?.gavekort || now, changefreq: "monthly", priority: 0.85 },
      { loc: "/blog", lastmod: lastmod?.blog || now, changefreq: "monthly", priority: 0.8 },
      { loc: "/en", lastmod: lastmod?.home || now, changefreq: "weekly", priority: 0.8 },
      { loc: "/en/services", lastmod: lastmod?.services || now, changefreq: "monthly", priority: 0.7 },
      { loc: "/en/blog", lastmod: lastmod?.blog || now, changefreq: "monthly", priority: 0.6 },
      ...LEGAL_PAGES.flatMap((page): SitemapUrl[] => {
        const date = lastmod?.legal?.[page.key] || now;
        const priority = page.key === "about" ? 0.7 : 0.2;
        return [
          { loc: `/${page.slug}`, lastmod: date, changefreq: "monthly", priority },
          { loc: `/en/${page.slug}`, lastmod: date, changefreq: "monthly", priority: priority / 2 },
        ];
      }),
    ];

    const blogPosts = await fetchSanityData<BlogPostSitemapEntry[]>(
      BLOG_POSTS_SITEMAP_QUERY,
    ).catch((error) => {
      console.warn("Failed to fetch blog posts for sitemap:", error);
      return [];
    });

    const blogPages: SitemapUrl[] = (blogPosts || []).map((post) => ({
      loc: withLang(`/blog/${post.slug}`, post.language),
      lastmod: post._updatedAt || now,
      changefreq: "monthly",
      priority: 0.7,
    }));

    const servicePagesData = await fetchSanityData<BlogPostSitemapEntry[]>(
      SERVICE_PAGE_SLUGS_QUERY,
    ).catch((error) => {
      console.warn("Failed to fetch service pages for sitemap:", error);
      return [];
    });

    const servicePages: SitemapUrl[] = (servicePagesData || []).map((page) => ({
      loc: withLang(`/${page.slug}`, page.language),
      lastmod: page._updatedAt || now,
      changefreq: "monthly",
      priority: 0.9,
    }));

    const xml = generateSitemapXml(baseUrl, [
      ...staticPages,
      ...servicePages,
      ...blogPages,
    ]);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return new NextResponse("Error generating sitemap", { status: 500 });
  }
}
