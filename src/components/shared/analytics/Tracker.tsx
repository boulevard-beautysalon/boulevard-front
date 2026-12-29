"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { localeFromPathname, stripLocale } from "@/i18n/config";
import { onConsentChange, readConsent } from "@/components/shared/consent/consentStore";
import { ANALYTICS } from "@/lib/analytics/config";

/**
 * First-party, cookieless stats for the /admin dashboard:
 * - one "visit" per tab with its source (referrer, UTM tags, ad click id),
 * - page count per visit (soft navigations),
 * - clicks on booking, course, gift card, Instagram, email and map links,
 * - confirmed bookings: the booking system sends the client to /tak, which asks the
 *   site's other open tabs (BroadcastChannel, no storage) which visit the booking
 *   came from,
 * - gift card sales: the visit id is passed to Stripe as client_reference_id and the
 *   Stripe webhook records the sale with its channel.
 *
 * Nothing identifying is stored: the visit id is random and kept in memory, so a
 * visit ends with the tab. Only if the visitor allowed statistics cookies is the id
 * kept in sessionStorage, so a reload or a new tab keeps the original source.
 * GA4 events (book_click, booking_completed) are sent separately by the consent
 * code (googleAnalytics.ts, tak/BookingCompleted.tsx), so nothing is pushed here.
 */
const ENDPOINT = "/api/t";
const SS_KEY = "bv-visit";
const CHANNEL = "bv-stats";
const VISIT_TIMEOUT_MS = 30 * 60 * 1000;
const BOOKING_MATCH_MS = 3 * 60 * 60 * 1000;
const CLICK_IDS = ["gclid", "gbraid", "wbraid", "fbclid", "ttclid", "msclkid"];
const NON_SERVICE_ROOTS = new Set(ANALYTICS.nonServiceRoots);

let visitId: string | null = null;
let lastBooking: { service: string | null; at: number } | null = null;
let bookingRecorded = false; // one booking per thank-you page load

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }))) return;
  } catch {
    /* fall through */
  }
  fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

function randomId() {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20);
}

const canPersist = () => !!readConsent()?.statistics;
/** Statistics consent as a word for the dashboard: yes, no, or none (banner not answered yet). */
const consentWord = () => {
  const c = readConsent();
  return c ? (c.statistics ? "yes" : "no") : "none";
};

function storedVisit(): string | null {
  if (!canPersist()) return null;
  try {
    const raw = sessionStorage.getItem(SS_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { id: string; at: number };
    return Date.now() - v.at < VISIT_TIMEOUT_MS ? v.id : null;
  } catch {
    return null;
  }
}

function touchVisit() {
  if (!visitId || !canPersist()) return;
  try {
    sessionStorage.setItem(SS_KEY, JSON.stringify({ id: visitId, at: Date.now() }));
  } catch {
    /* private mode */
  }
}

function linkKind(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (url.protocol === "mailto:") return "email";
  if (url.protocol === "tel:") return "phone";
  if (ANALYTICS.bookingHost.test(host)) return "booking";
  if (ANALYTICS.courseHost.test(host)) return "course";
  if (ANALYTICS.paymentHosts.includes(host)) return "gift";
  if (host.endsWith("instagram.com")) return "instagram";
  if (host === "maps.app.goo.gl" || host.startsWith("maps.google.") || (/^google\./.test(host) && url.pathname.startsWith("/maps")))
    return "maps";
  return null;
}

function serviceFor(a: Element, url: URL, path: string): string | null {
  const tagged = a.closest("[data-track-service]")?.getAttribute("data-track-service");
  if (tagged) return tagged;
  const root = stripLocale(path).split("/")[1] ?? "";
  if (!NON_SERVICE_ROOTS.has(root)) return `/${root}`; // a service page
  if (ANALYTICS.bookingHost.test(url.hostname)) {
    const sub = url.hostname.split(".")[0];
    return ANALYTICS.bookingGroups[sub] ?? sub;
  }
  return null;
}

const isThankYou = (path: string) => stripLocale(path) === ANALYTICS.thankYouPath;

/** On the thank-you page: find the visit that the booking came from, then record the booking. */
function recordBooking() {
  if (bookingRecorded) return;
  bookingRecorded = true;
  const q = new URLSearchParams(window.location.search);
  const group = q.get("m");
  const fallbackService = group ? (ANALYTICS.bookingGroups[group] ?? group) : null;
  const finish = (id: string | null, service: string | null) => {
    const sv = service ?? fallbackService;
    send({ t: "click", id: id ?? randomId(), k: "booked", sv, h: group ?? "", p: window.location.pathname });
  };
  const stored = storedVisit();
  if (typeof BroadcastChannel === "undefined") return finish(stored, null);
  const bc = new BroadcastChannel(CHANNEL);
  let best: { id: string; service: string | null; at: number } | null = null;
  bc.onmessage = (e) => {
    const d = e.data as { type?: string; id?: string; service?: string | null; at?: number };
    if (d?.type === "here" && d.id && typeof d.at === "number" && (!best || d.at > best.at)) {
      best = { id: d.id, service: d.service ?? null, at: d.at };
    }
  };
  bc.postMessage({ type: "who" });
  window.setTimeout(() => {
    bc.close();
    const found = best as { id: string; service: string | null } | null;
    finish(found?.id ?? stored, found?.service ?? null);
  }, 600);
}

export default function Tracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (navigator.webdriver) return;
    const thankYou = isThankYou(window.location.pathname);

    // Start (or resume) the visit once per tab. The thank-you page is reached from the
    // booking system, so it never starts a visit of its own.
    if (!visitId && !thankYou) {
      const resumed = storedVisit();
      if (resumed) {
        visitId = resumed;
      } else {
        visitId = randomId();
        const q = new URLSearchParams(window.location.search);
        const referrer = document.referrer;
        const internal = referrer && new URL(referrer).host === window.location.host;
        const tagged = q.has("utm_source") || CLICK_IDS.some((k) => q.has(k));
        // A reload / new tab from our own page without consent: no new source to record.
        if (!internal || tagged) {
          send({
            t: "visit",
            id: visitId,
            p: window.location.pathname,
            l: localeFromPathname(window.location.pathname),
            ref: internal ? "" : referrer,
            us: q.get("utm_source"),
            um: q.get("utm_medium"),
            uc: q.get("utm_campaign"),
            uco: q.get("utm_content"),
            ut: q.get("utm_term"),
            ck: CLICK_IDS.find((k) => q.has(k)) ?? null,
            cs: consentWord(),
          });
        }
      }
      touchVisit();
    }
    if (thankYou) recordBooking();

    // Answer the thank-you page in another tab: "this visit clicked Book recently".
    let bc: BroadcastChannel | null = null;
    if (!thankYou && typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel(CHANNEL);
      bc.onmessage = (e) => {
        if ((e.data as { type?: string })?.type !== "who" || !visitId || !lastBooking) return;
        if (Date.now() - lastBooking.at > BOOKING_MATCH_MS) return;
        bc?.postMessage({ type: "here", id: visitId, service: lastBooking.service, at: lastBooking.at });
      };
    }
    const off = onConsentChange(() => {
      touchVisit();
      if (visitId) send({ t: "consent", id: visitId, cs: consentWord() });
    });

    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !visitId) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      const kind = linkKind(url);
      if (!kind) return;
      const service = serviceFor(a, url, window.location.pathname);
      send({ t: "click", id: visitId, k: kind, sv: service, h: url.hostname + url.pathname, p: window.location.pathname });
      touchVisit();
      if (kind === "booking") {
        lastBooking = { service, at: Date.now() };
      }
      if (kind === "gift" && url.hostname === "buy.stripe.com" && !url.searchParams.has("client_reference_id")) {
        // Lets the Stripe webhook attribute the sale to this visit's channel.
        url.searchParams.set("client_reference_id", visitId);
        a.href = url.toString();
      }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      off();
      bc?.close();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  // Count soft navigations as pages of the same visit.
  useEffect(() => {
    if (!pathname || !visitId) return;
    if (lastPath.current === null) {
      lastPath.current = pathname; // the landing page is counted by the visit itself
      return;
    }
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      send({ t: "page", id: visitId });
      touchVisit();
    }
  }, [pathname]);

  return null;
}
