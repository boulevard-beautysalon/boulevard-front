import type { Metadata } from "next";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import Link from "next/link";
import Container from "@/components/shared/container/Container";
import { Breadcrumbs } from "@/components/shared/breadcrumbs/Breadcrumbs";
import { LEGAL_PAGE_QUERY } from "@/lib/queries";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { getMetadataFromSanity } from "@/utils/getMetadataFromSanity";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { legalPage, type LegalPageKey } from "@/constants/legalPages";
import { EMAIL } from "@/constants/constants";

type LegalDoc = {
  title?: string;
  metaDescription?: string;
  updatedAt?: string;
  language?: string;
  body?: PortableTextBlock[];
};

const getDoc = (key: LegalPageKey, lang: Locale) =>
  fetchSanityData<LegalDoc | null>(LEGAL_PAGE_QUERY, { key, lang });

export async function legalMetadata(key: LegalPageKey, lang: Locale): Promise<Metadata> {
  const doc = await getDoc(key, lang);
  const page = legalPage(key);
  return getMetadataFromSanity({
    seo: null,
    path: localizePath(`/${page.slug}`, lang),
    lang,
    defaultTitle: `${doc?.title || page.title[lang]} | Boulevard Beauty Salon`,
    defaultDescription: doc?.metaDescription,
  });
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:|\/\/)/i.test(href);

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="mt-10 mb-3 font-evolenta text-[22px] lg:text-[28px] leading-[120%] uppercase">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="mt-6 mb-2 text-[16px] font-semibold">{children}</h3>,
    normal: ({ children }) => <p className="mb-4 leading-[160%]">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="mb-4 flex flex-col gap-2 pl-5 list-disc marker:text-taupe">{children}</ul>,
    number: ({ children }) => <ol className="mb-4 flex flex-col gap-2 pl-5 list-decimal">{children}</ol>,
  },
  listItem: ({ children }) => <li className="leading-[160%]">{children}</li>,
  marks: {
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      const cls = "underline underline-offset-2 decoration-taupe xl:hover:text-brown transition-colors";
      return isExternal(href) ? (
        <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      ) : (
        <Link href={href} className={cls}>
          {children}
        </Link>
      );
    },
  },
};

export default async function LegalPageView({ pageKey, lang }: { pageKey: LegalPageKey; lang: Locale }) {
  const t = getDictionary(lang);
  const page = legalPage(pageKey);
  const doc = await getDoc(pageKey, lang);
  const title = doc?.title || page.title[lang];
  const path = localizePath(`/${page.slug}`, lang);
  const updated = doc?.updatedAt
    ? new Date(`${doc.updatedAt}T12:00:00Z`).toLocaleDateString(t.dateLocale, { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <>
      <section className="bg-greige text-black">
        <Container className="pt-[130px] lg:pt-[179px] pb-8 lg:pb-14">
          <h1 className="font-evolenta text-[34px] sm:text-[44px] lg:text-[64px] leading-[110%] uppercase break-words">{title}</h1>
          {updated && (
            <p className="mt-4 text-[12px] uppercase tracking-[0.06em] text-black/60">
              {t.legal.updated}: {updated}
            </p>
          )}
        </Container>
      </section>
      <Breadcrumbs
        steps={[{ label: t.breadcrumbs.home, href: localizePath("/", lang) }, { label: title }]}
        currentPath={path}
        className="pb-6 lg:pb-8"
      />
      <Container className="pb-20 lg:pb-[116px]">
        <article lang={doc?.language === "en" ? "en" : "da"} className="max-w-[760px] text-[15px] lg:text-[16px] font-light">
          {doc?.body?.length ? (
            <PortableText value={doc.body} components={components} />
          ) : (
            <p>
              {t.legal.missing}{" "}
              <a href={`mailto:${EMAIL}`} className="underline">{EMAIL}</a>
            </p>
          )}
        </article>
      </Container>
    </>
  );
}
