"use client";

/**
 * Google Analytics 4, loaded straight from gtag.js (not through GTM) and only after
 * the visitor allows statistics cookies. The consent "default" must already be in
 * dataLayer (ConsentManager pushes it) before this runs.
 */

type Gtag = (...args: unknown[]) => void;

function gtag(): Gtag {
  window.dataLayer = window.dataLayer || [];
  const w = window as unknown as { gtag?: Gtag };
  if (!w.gtag) {
    // gtag() pushes the `arguments` object, which gtag.js expects.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments as unknown as object);
    };
  }
  return w.gtag;
}

let loadedId: string | null = null;

/** Sites that are part of our own booking/payment flow, never a traffic source. */
const OWN_FLOW_HOSTS = ["planway.com", "stripe.com"];

function isOwnFlowReferrer(referrer: string): boolean {
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    return OWN_FLOW_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}
/** Events fired before gtag.js was configured (e.g. on /tak during first render). */
const pending: [string, Record<string, unknown>][] = [];

/**
 * Send a GA4 event. Before GA4 is loaded the event waits; it is only ever sent if
 * the visitor has allowed statistics (otherwise GA4 never loads).
 */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (loadedId) gtag()("event", name, params);
  else pending.push([name, params]);
}

export function loadGoogleAnalytics(measurementId: string) {
  if (loadedId === measurementId) return;
  loadedId = measurementId;
  const g = gtag();
  g("js", new Date());
  // Back from the booking system or payment page (e.g. Planway -> /tak): don't count
  // that site as a new traffic source, so the visit keeps its original source
  // (Google, the Google profile, ChatGPT...). Same as GA4's "unwanted referrals".
  if (isOwnFlowReferrer(document.referrer)) g("set", "ignore_referrer", true);
  g("config", measurementId);
  for (const [name, params] of pending.splice(0)) g("event", name, params);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(s);
}

/** Which outbound links count as what. Hostnames are matched on their ending. */
const CLICK_RULES: { event: string; hosts: string[] }[] = [
  { event: "book_click", hosts: ["planway.com"] },
  { event: "gift_card_click", hosts: ["buy.stripe.com", "checkout.stripe.com"] },
  { event: "course_click", hosts: ["learnwax.eu"] },
  { event: "instagram_click", hosts: ["instagram.com"] },
];

function classify(url: URL): string | null {
  if (url.protocol === "mailto:") return "email_click";
  if (url.protocol === "tel:") return "phone_click";
  const host = url.hostname.toLowerCase();
  for (const rule of CLICK_RULES) {
    if (rule.hosts.some((h) => host === h || host.endsWith(`.${h}`))) return rule.event;
  }
  return null;
}

/**
 * One delegated listener for the whole site: a click on a booking (Planway),
 * gift card, course, Instagram or email link sends a named GA4 event with the
 * link, its text and the page it was clicked on. Returns a cleanup function.
 */
export function trackOutboundClicks(): () => void {
  const onClick = (e: MouseEvent) => {
    if (e.type === "auxclick" && e.button !== 1) return; // middle click only
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a) return;
    let url: URL;
    try {
      url = new URL(a.href, window.location.href);
    } catch {
      return;
    }
    const event = classify(url);
    if (!event || !loadedId) return;
    trackEvent(event, {
      link_url: url.href,
      link_domain: url.hostname,
      link_text: (a.textContent || a.getAttribute("aria-label") || "").trim().slice(0, 100),
      page_path: window.location.pathname,
      // Planway sub-account = which master/booking page (body-care, manicure, ...)
      booking_account: event === "book_click" ? url.hostname.split(".")[0] : undefined,
      transport_type: "beacon",
    });
  };
  // capture: still fires when a link opens in a new tab or the page navigates away
  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
  return () => {
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("auxclick", onClick, true);
  };
}
