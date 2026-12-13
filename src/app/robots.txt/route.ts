import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/siteUrl";

// Search engines and AI answer engines are allowed everywhere except the API.
// /_next/image is no longer blocked: Google must be able to fetch page images.
// The AI crawlers are listed explicitly so a future blanket rule can't shut
// them out by accident (ChatGPT search relies on OAI-SearchBot + Bing).
const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Applebot",
];

export async function GET() {
  const botRules = AI_AND_SEARCH_BOTS.map(
    (bot) => `User-agent: ${bot}\nAllow: /\nDisallow: /api/\nDisallow: /admin\n`,
  ).join("\n");

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin

${botRules}
Sitemap: ${SITE_URL}/sitemap.xml
`;

  return new NextResponse(robotsTxt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate",
    },
  });
}
