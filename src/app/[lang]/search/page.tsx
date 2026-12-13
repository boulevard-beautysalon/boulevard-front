import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/shared/container/Container";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import SearchForm from "@/components/shared/search/SearchForm";
import { SITE_SEARCH_QUERY } from "@/lib/queries";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { localizePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { postHref } from "@/utils/blogPostLang";

type SearchResults = {
  services: { title: string; slug: string; intro?: string }[];
  posts: { heroTitle: string; heroDescription?: string; slug: string; language?: string }[];
};

export const metadata: Metadata = {
  title: "Søg | Boulevard Beauty Salon",
  robots: { index: false, follow: true },
};

/** Words -> GROQ match terms ("voks ben" -> ["voks*", "ben*"]). */
function toTerms(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .slice(0, 6)
    .map((w) => `${w}*`);
}

export default async function SearchPage({
  params,
  searchParams,
}: PageProps<"/[lang]/search">) {
  const lang = toLocale((await params).lang);
  const t = getDictionary(lang);
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const terms = toTerms(q);

  const results =
    terms.length > 0
      ? await fetchSanityData<SearchResults>(SITE_SEARCH_QUERY, { lang, terms })
      : null;
  const services = results?.services ?? [];
  const posts = results?.posts ?? [];

  return (
    <>
      <section className="rounded-b-[18px] bg-black text-beige">
        <Container className="pt-[147px] lg:pt-[179px] pb-10 lg:pb-16">
          <h1 className="mb-6 lg:mb-9 font-evolenta text-[36px] lg:text-[64px] leading-[120%] uppercase">
            {q ? t.search.resultsFor(q) : t.search.title}
          </h1>
          <SearchForm initialQuery={q} />
        </Container>
      </section>
      <Breadcrumbs
        steps={[
          { label: t.breadcrumbs.home, href: localizePath("/", lang) },
          { label: t.search.title },
        ]}
        currentPath={localizePath("/search", lang)}
        className="pb-6 lg:pb-8"
      />
      <Container className="pb-25 lg:pb-[116px]">
        {!q && <p className="text-[16px]">{t.search.empty}</p>}
        {q && services.length === 0 && posts.length === 0 && (
          <p className="text-[16px]">
            {t.search.nothing}{" "}
            <Link href={localizePath("/services", lang)} className="underline">
              {t.service.allTreatments} →
            </Link>
          </p>
        )}
        {services.length > 0 && (
          <div className="mb-14">
            <h2 className="mb-6 font-evolenta text-[24px] lg:text-[32px] uppercase">
              {t.search.treatments}
            </h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={localizePath(`/${s.slug}`, lang)}
                    className="block h-full rounded-[18px] bg-white p-6 xl:hover:shadow-lg transition-shadow"
                  >
                    <p className="mb-2 font-evolenta text-[20px] uppercase">{s.title}</p>
                    {s.intro && (
                      <p className="text-[14px] font-light line-clamp-3">{s.intro}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {posts.length > 0 && (
          <div>
            <h2 className="mb-6 font-evolenta text-[24px] lg:text-[32px] uppercase">
              {t.search.articles}
            </h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={postHref(p)}
                    className="block h-full rounded-[18px] bg-white p-6 xl:hover:shadow-lg transition-shadow"
                  >
                    <p className="mb-2 font-evolenta text-[20px] uppercase">{p.heroTitle}</p>
                    {p.heroDescription && (
                      <p className="text-[14px] font-light line-clamp-3">{p.heroDescription}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </>
  );
}
