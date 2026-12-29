/**
 * Traffic channels (labels per language are in ./i18n.ts) for the stats dashboard (/admin). A visit gets exactly one
 * channel, worked out on the server from UTM tags, ad click ids and the referrer.
 * Spend entered in the dashboard uses the same keys, so cost per booking click
 * can be computed per channel.
 */
export const CHANNELS = [
  { key: "google_ads", paid: true },
  { key: "instagram_ads", paid: true },
  { key: "facebook_ads", paid: true },
  { key: "meta_ads", paid: true }, // Meta ad whose placement (Instagram or Facebook) is unknown
  { key: "tiktok_ads", paid: true },
  { key: "other_ads", paid: true },
  { key: "google_organic", paid: false },
  { key: "google_maps", paid: false },
  { key: "chatgpt", paid: false },
  { key: "gemini", paid: false },
  { key: "perplexity", paid: false },
  { key: "copilot", paid: false },
  { key: "ai", paid: false },
  { key: "other_search", paid: false },
  { key: "instagram", paid: false },
  { key: "facebook", paid: false },
  { key: "tiktok", paid: false },
  { key: "threads", paid: false },
  { key: "partner", paid: false },
  { key: "email", paid: false },
  { key: "referral", paid: false },
  { key: "direct", paid: false },
] as const;

/** AI assistants by referrer host or utm_source. */
function aiChannel(hostOrSource: string): ChannelKey | null {
  const v = hostOrSource.toLowerCase();
  if (/chatgpt|openai/.test(v)) return "chatgpt";
  if (/gemini|bard/.test(v)) return "gemini";
  if (/perplexity/.test(v)) return "perplexity";
  if (/copilot/.test(v)) return "copilot";
  if (/claude|meta\.ai|grok|deepseek|mistral|you\.com|phind|^ai$/.test(v)) return "ai";
  return null;
}

export type ChannelKey = (typeof CHANNELS)[number]["key"];

export const isChannel = (key: string): key is ChannelKey => CHANNELS.some((c) => c.key === key);

export type VisitSource = {
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  /** Which ad click id was on the landing URL: gclid, fbclid, ttclid, msclkid… */
  click?: string | null;
  /** Browser user agent: Instagram/Facebook in-app browsers name themselves there. */
  ua?: string | null;
};

/** Meta ads: Instagram vs Facebook from utm_source ({{site_source_name}} gives ig, fb, msg, an), else the app. */
function metaAd(src: string, ref: string, ua: string): ChannelKey {
  if (/instagram|^ig$/.test(src)) return "instagram_ads";
  if (/facebook|^fb$|^msg$|messenger|^an$/.test(src)) return "facebook_ads";
  if (/(^|\.)instagram\.com$/.test(ref) || /instagram/i.test(ua)) return "instagram_ads";
  if (/(^|\.)(facebook\.com|fb\.com|messenger\.com)$/.test(ref) || /FBAN|FBAV|FB_IAB/.test(ua)) return "facebook_ads";
  return "meta_ads";
}

const PAID_MEDIUM = /^(cpc|ppc|paid|paidsocial|paid_social|paid-social|cpm|ads?|display|retargeting|sponsored)$/i;
const AI_HOSTS = /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|bard\.google\.com|copilot\.microsoft\.com|claude\.ai|you\.com|phind\.com|meta\.ai|grok\.com|x\.ai|deepseek\.com|mistral\.ai)$/i;
const AI_SOURCES = /^(chatgpt(\.com)?|openai|perplexity(\.ai)?|gemini|copilot|claude(\.ai)?|ai)$/i;
const OTHER_SEARCH = /(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|yandex\.[a-z]+|startpage\.com|qwant\.com|brave\.com|search\.brave\.com|jubii\.dk)$/i;
const PARTNER_HOSTS = /(^|\.)(learnwax\.eu|bodycareroom\.[a-z]+|planway\.com)$/i;
const MAIL_HOSTS = /(^|\.)(mail\.google\.com|outlook\.(live|office)\.com|mail\.yahoo\.com)$/i;

export function hostOf(url: string | null | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/** One channel per visit. Order matters: paid signals win over the referrer. */
export function classifyChannel(v: VisitSource, ownHost = "boulevardsalon.dk"): ChannelKey {
  const src = (v.utm_source || "").trim().toLowerCase();
  const med = (v.utm_medium || "").trim().toLowerCase();
  const camp = (v.utm_campaign || "").trim().toLowerCase();
  const click = (v.click || "").toLowerCase();
  const ref = hostOf(v.referrer);
  const paid = PAID_MEDIUM.test(med);
  const ua = v.ua || "";

  // 1. Ads: click ids are the most reliable signal.
  if (click === "gclid" || click === "gbraid" || click === "wbraid") return "google_ads";
  if (click === "ttclid") return "tiktok_ads";
  if (click === "msclkid") return "other_ads";
  if (paid) {
    if (/google|adwords|youtube/.test(src)) return "google_ads";
    if (/facebook|instagram|^fb$|^ig$|^msg$|^an$|meta/.test(src)) return metaAd(src, ref, ua);
    if (/tiktok/.test(src)) return "tiktok_ads";
    return "other_ads";
  }
  // fbclid is added to every outbound Facebook/Instagram link, paid or not.
  if (click === "fbclid" && /facebook|instagram|^fb$|^ig$|meta/.test(src) && /ad|paid/.test(camp)) return metaAd(src, ref, ua);

  // 2. Tagged links (Business Profile, Instagram bio, newsletters…).
  if (src) {
    if (/gbp|google_?business|googlemybusiness|gmb|maps/.test(src) || /gbp|google_?business|maps/.test(camp) || med === "gbp")
      return "google_maps";
    if (AI_SOURCES.test(src)) return aiChannel(src) ?? "ai";
    if (/threads/.test(src)) return "threads";
    if (/instagram|^ig$/.test(src)) return "instagram";
    if (/facebook|^fb$/.test(src)) return "facebook";
    if (/tiktok/.test(src)) return "tiktok";
    if (med === "email" || /newsletter|mail/.test(src)) return "email";
    if (/learnwax|bodycare|planway/.test(src)) return "partner";
    if (src === "google" && (med === "organic" || !med)) return "google_organic";
    if (/bing|duckduckgo|yahoo|ecosia/.test(src)) return "other_search";
  }

  // 3. Referrer.
  if (!ref || ref === ownHost || ref.endsWith(`.${ownHost}`)) {
    // Instagram and Facebook in-app browsers often send no referrer: the app names itself in the user agent.
    if (/instagram/i.test(ua)) return "instagram";
    if (/FBAN|FBAV|FB_IAB/.test(ua) || click === "fbclid") return "facebook";
    return "direct";
  }
  if (AI_HOSTS.test(ref)) return aiChannel(ref) ?? "ai";
  if (/(^|\.)threads\.(net|com)$/.test(ref)) return "threads";
  if (/(^|\.)maps\.google\./.test(ref) || /^google\.[a-z.]+$/.test(ref) && /maps/.test(v.referrer || "")) return "google_maps";
  if (/(^|\.)google\.[a-z.]+$/.test(ref) || ref === "googleapis.com") return "google_organic";
  if (OTHER_SEARCH.test(ref)) return "other_search";
  if (/(^|\.)instagram\.com$/.test(ref)) return "instagram";
  if (/(^|\.)(facebook\.com|fb\.com|messenger\.com)$/.test(ref)) return "facebook";
  if (/(^|\.)tiktok\.com$/.test(ref)) return "tiktok";
  if (PARTNER_HOSTS.test(ref)) return "partner";
  if (MAIL_HOSTS.test(ref)) return "email";
  return "referral";
}

/** Browser from the user agent, in-app browsers first (they also say "Safari"/"Chrome"). */
export function browserOf(ua: string): string {
  if (/instagram/i.test(ua)) return "instagram_app";
  if (/FBAN|FBAV|FB_IAB/.test(ua)) return "facebook_app";
  if (/tiktok|musical_ly|bytedancewebview/i.test(ua)) return "tiktok_app";
  if (/SamsungBrowser/i.test(ua)) return "samsung";
  if (/Edg(e|A|iOS)?\//.test(ua)) return "edge";
  if (/OPR\/|Opera/.test(ua)) return "opera";
  if (/Firefox|FxiOS/.test(ua)) return "firefox";
  if (/CriOS|Chrome\//.test(ua)) return "chrome";
  if (/Safari\//.test(ua) && /Version\//.test(ua)) return "safari";
  if (/iPhone|iPad/.test(ua)) return "safari_webview";
  return "other";
}

/** Device class from the user agent (no fingerprinting, just a coarse bucket). */
export function deviceOf(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(ua)) return "mobile";
  return "desktop";
}

export const BOT_UA =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|whatsapp|telegrambot|discordbot|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|vercel-screenshot|preview/i;
