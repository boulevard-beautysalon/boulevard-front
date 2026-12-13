"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { localeFromPathname, stripLocale } from "@/i18n/config";
import { onConsentChange, readConsent } from "@/components/shared/consent/consentStore";

/**
 * First-party, cookieless stats for the /admin dashboard:
 * - one "visit" per tab with its source (referrer, UTM tags, ad click id),
 * - page count per visit (soft navigations),
 * - clicks on booking (Planway), course, gift card, Instagram, email and map links.
 *
 * Nothing identifying is stored: the visit id is random and kept in memory, so a
 * visit ends with the tab. Only if the visitor allowed statistics cookies is the id
 * kept in sessionStorage, so a reload or a new tab keeps the original source.
 * Booking clicks are also pushed to the GTM dataLayer (event "book_click") for GA4/Ads.
 */
const ENDPOINT = "/api/t";
const SS_KEY = "bv-visit";
const VISIT_TIMEOUT_MS = 30 * 60 * 1000;
const CLICK_IDS = ["gclid", "gbraid", "wbraid", "fbclid", "ttclid", "msclkid"];
const NON_SERVICE_ROOTS = new Set(["", "services", "blog", "gavekort", "search", "privatlivspolitik", "cookiepolitik", "handelsbetingelser"]);

/** Planway subdomain → service group, for booking links outside a service page. */
const PLANWAY_GROUPS: Record<string, string> = {
  "body-care": "Voks / ansigt / krop (Body Care)",
  manicure: "Negle (Ionela)",
  "lume-nails": "Negle (Anna)",
  "katia-breslavets": "Bryn & vipper (Katya)",
};

let visitId: string | null = null;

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

function canPersist() {
  return !!readConsent()?.statistics;
}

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
  if (host.endsWith("planway.com")) return "booking";
  if (host.endsWith("learnwax.eu")) return "course";
  if (host === "buy.stripe.com" || host === "checkout.stripe.com") return "gift";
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
  const sub = url.hostname.split(".")[0];
  if (url.hostname.endsWith("planway.com")) return PLANWAY_GROUPS[sub] ?? sub;
  return null;
}

export default function Tracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  // Start (or resume) the visit once per tab.
  useEffect(() => {
    if (navigator.webdriver) return;
    if (!visitId) {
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
          });
        }
      }
      touchVisit();
    }
    const off = onConsentChange(() => touchVisit());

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
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "book_click", service: service ?? "", booking_host: url.hostname });
      }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      off();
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
