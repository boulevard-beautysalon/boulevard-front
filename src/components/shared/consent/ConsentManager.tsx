"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GoogleTagManager } from "@next/third-parties/google";
import { useT } from "@/i18n/LangProvider";
import { legalPage } from "@/constants/legalPages";
import { OPEN_EVENT, readConsent, saveConsent, type Consent } from "./consentStore";
import { loadGoogleAnalytics, trackOutboundClicks } from "./googleAnalytics";

type Choice = Pick<Consent, "statistics" | "marketing">;

/** Google Consent Mode v2 signal, sent before and after GTM loads. */
function pushConsent(mode: "default" | "update", c: Choice) {
  window.dataLayer = window.dataLayer || [];
  // gtag() pushes the `arguments` object, which GTM expects.
  // eslint-disable-next-line prefer-rest-params
  const gtag: (...args: unknown[]) => void = function () { window.dataLayer!.push(arguments as unknown as object); };
  gtag("consent", mode, {
    analytics_storage: c.statistics ? "granted" : "denied",
    ad_storage: c.marketing ? "granted" : "denied",
    ad_user_data: c.marketing ? "granted" : "denied",
    ad_personalization: c.marketing ? "granted" : "denied",
    functionality_storage: "granted",
    security_storage: "granted",
  });
}

/**
 * Own cookie banner (Danish cookie order + GDPR): nothing but necessary storage
 * before a choice, "Accept all" and "Only necessary" equally prominent, granular
 * settings, and a footer link to change or withdraw consent. GTM only loads after
 * the visitor allows statistics or marketing; GA4 (gtag.js) only after statistics.
 */
export default function ConsentManager({ gtmId, gaId }: { gtmId: string; gaId: string }) {
  const { t, href, lang } = useT();
  const [consent, setConsent] = useState<Consent | null>(null);
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [draft, setDraft] = useState<Choice>({ statistics: false, marketing: false });

  useEffect(() => {
    const stored = readConsent();
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only readable after mount */
    setConsent(stored);
    if (stored) setDraft({ statistics: stored.statistics, marketing: stored.marketing });
    else setOpen(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    const reopen = () => {
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const loadGtm = !!consent && (consent.statistics || consent.marketing);

  const decide = (choice: Choice) => {
    const prev = consent;
    const saved = saveConsent(choice);
    // GTM already running: tell it about the new choice (first load sends "default" below).
    if (prev && (prev.statistics || prev.marketing)) pushConsent("update", choice);
    setConsent(saved);
    setDraft(choice);
    setOpen(false);
    setDetails(false);
    // Withdrawing consent after GTM ran: reload so its scripts are gone.
    if (prev && (prev.statistics || prev.marketing) && !choice.statistics && !choice.marketing) {
      window.location.reload();
    }
  };

  useEffect(() => {
    if (loadGtm && consent) pushConsent("default", consent);
    // only when GTM is about to mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadGtm]);

  // GA4 only with statistics consent; runs after the consent "default" above.
  const loadGa = !!consent?.statistics;
  useEffect(() => {
    if (!loadGa) return;
    loadGoogleAnalytics(gaId);
    return trackOutboundClicks();
  }, [loadGa, gaId]);

  const btn =
    "glass-shimmer relative flex h-11 flex-1 basis-0 min-w-[140px] items-center justify-center rounded-full border px-4 text-[11px] uppercase tracking-[0.06em] transition-[filter,background-color] duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver";
  const primary = `${btn} metal-silver border-white/70 text-black xl:hover:brightness-105`;

  return (
    <>
      {loadGtm && <GoogleTagManager gtmId={gtmId} />}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          className="fixed inset-x-2 bottom-2 z-[60] sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-[min(520px,calc(100vw-2rem))] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-[20px] border border-white/15 bg-[#1d1a18]/95 p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-md sm:p-6">
            <p id="cookie-title" className="font-evolenta text-[20px] leading-[110%] text-metal">
              {t.consent.title}
            </p>
            <p className="mt-3 text-[12px] leading-[150%] text-white/80">
              {t.consent.text}{" "}
              <Link href={href(`/${legalPage("cookies").slug}`)} className="underline underline-offset-2 xl:hover:text-white">
                {legalPage("cookies").title[lang]}
              </Link>
              {" · "}
              <Link href={href(`/${legalPage("privacy").slug}`)} className="underline underline-offset-2 xl:hover:text-white">
                {legalPage("privacy").title[lang]}
              </Link>
            </p>

            {details && (
              <ul className="mt-4 flex flex-col divide-y divide-white/10 rounded-[14px] border border-white/10 bg-white/[0.04]">
                {(
                  [
                    ["necessary", t.consent.necessary, t.consent.necessaryText],
                    ["statistics", t.consent.statistics, t.consent.statisticsText],
                    ["marketing", t.consent.marketing, t.consent.marketingText],
                  ] as const
                ).map(([key, title, text]) => {
                  const locked = key === "necessary";
                  const checked = locked ? true : draft[key];
                  return (
                    <li key={key} className="flex items-start gap-4 p-3.5">
                      <div className="flex-1">
                        <p className="text-[12px] font-semibold uppercase tracking-[0.04em]">{title}</p>
                        <p className="mt-1 text-[11px] leading-[145%] text-white/65">{text}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        aria-label={title}
                        disabled={locked}
                        onClick={() => !locked && setDraft((d) => ({ ...d, [key]: !d[key] }))}
                        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors duration-300 ${
                          checked ? "metal-silver border-white/70" : "border-white/30 bg-white/10"
                        } ${locked ? "opacity-60" : "cursor-pointer"}`}
                      >
                        <span
                          className={`absolute top-1/2 size-[18px] -translate-y-1/2 rounded-full shadow transition-[left] duration-300 ${
                            checked ? "left-[22px] bg-[#1d1a18]" : "left-[2px] bg-white"
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className={primary} onClick={() => decide({ statistics: true, marketing: true })}>
                <span className="relative z-10">{t.consent.acceptAll}</span>
              </button>
              <button type="button" className={primary} onClick={() => decide({ statistics: false, marketing: false })}>
                <span className="relative z-10">{t.consent.rejectAll}</span>
              </button>
              {details ? (
                <button
                  type="button"
                  className={`${btn} basis-full border-white/30 bg-white/10 text-white xl:hover:bg-white/15`}
                  onClick={() => decide(draft)}
                >
                  <span className="relative z-10">{t.consent.save}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className={`${btn} basis-full border-white/30 bg-white/10 text-white xl:hover:bg-white/15`}
                  onClick={() => setDetails(true)}
                >
                  <span className="relative z-10">{t.consent.settings}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
