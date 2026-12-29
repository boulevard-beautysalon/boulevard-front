import { NextResponse } from "next/server";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { SITE_URL } from "@/lib/siteUrl";
import { BODYCARE_INSTAGRAM_URL, BODYCARE_SITE_URL, EMAIL } from "@/constants/constants";

/**
 * /llms.txt — a plain-text summary of the salon for AI assistants
 * (ChatGPT, Claude, Perplexity, Gemini). Facts match the BeautySalon schema
 * and the Google Business Profile. Service pages and articles come from
 * Sanity, so new content appears here by itself.
 */

type Entry = { title?: string; slug: string; language: string; summary?: string };

const QUERY = `{
  "services": *[_type == "servicePage" && defined(slug.current)] | order(coalesce(order, 9999) asc, title asc){
    title, "slug": slug.current, "language": coalesce(language, "da"), "summary": intro
  },
  "posts": *[_type == "blogPost" && defined(slug.current)] | order(_createdAt desc){
    "title": heroTitle, "slug": slug.current, "language": coalesce(language, "da"), "summary": heroDescription
  }
}`;

const url = (path: string, language: string) =>
  `${SITE_URL}${language === "en" ? `/en${path}` : path}`;

const oneLine = (text?: string, max = 160) => {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

const list = (items: Entry[], path: (slug: string) => string) =>
  items
    .map((item) => {
      const summary = oneLine(item.summary);
      return `- [${item.title || item.slug}](${url(path(item.slug), item.language)})${summary ? `: ${summary}` : ""}`;
    })
    .join("\n");

export async function GET() {
  const data = await fetchSanityData<{ services: Entry[]; posts: Entry[] }>(QUERY).catch(
    () => ({ services: [], posts: [] }),
  );
  const byLang = (items: Entry[] = [], lang: string) => items.filter((i) => i.language === lang);

  const body = `# Boulevard Beauty Salon

> Beauty salon in the centre of Horsens, Denmark (Kongensgade 19 st. tv, 8700 Horsens). Waxing (voksbehandling, Brazilian, full body), manicure and pedicure with gel polish, lash lift, brow lamination, brow and lash tinting, facials, hydradermabrasion, chemical peels, microneedling, mesotherapy and body treatments, all under one roof. Online booking. Rated 5.0 on Google.

## Key facts
- Name: Boulevard Beauty Salon (waxing studio: Body Care Room)
- Address: Kongensgade 19 st. tv, 8700 Horsens, Denmark
- Opening hours: Monday–Saturday 09:00–18:00, Sunday closed
- Email: ${EMAIL}
- CVR: DK41088141
- Website: ${SITE_URL}/ (Danish), ${SITE_URL}/en (English)
- Booking: online via the "Book tid" buttons on each treatment page
- Gift cards: ${SITE_URL}/gavekort (sent by e-mail, valid 12 months)
- Serves clients from Horsens, Hedensted, Skanderborg, Odder, Vejle and Silkeborg: ${SITE_URL}/beauty-salon-naer-skanderborg-hedensted-odder-vejle
- Waxing courses for professionals (LearnWax): ${BODYCARE_SITE_URL}
- Instagram: https://www.instagram.com/boulevard.beauty_salon_/ and ${BODYCARE_INSTAGRAM_URL}
- About the salon: ${SITE_URL}/om-os

## Treatments (Danish)
${list(byLang(data.services, "da"), (s) => `/${s}`)}
${byLang(data.services, "en").length ? `\n## Treatments (English)\n${list(byLang(data.services, "en"), (s) => `/${s}`)}\n` : ""}
## Articles (Danish)
${list(byLang(data.posts, "da"), (s) => `/blog/${s}`)}
${byLang(data.posts, "en").length ? `\n## Articles (English)\n${list(byLang(data.posts, "en"), (s) => `/blog/${s}`)}\n` : ""}
## Optional
- [All treatments and prices](${SITE_URL}/services)
- [Blog](${SITE_URL}/blog)
- [Privacy policy](${SITE_URL}/privatlivspolitik)
`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
