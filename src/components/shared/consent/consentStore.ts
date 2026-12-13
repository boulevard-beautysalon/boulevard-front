"use client";

/** Cookie consent stored in localStorage. Necessary cookies are always on. */
export type Consent = {
  statistics: boolean;
  marketing: boolean;
  /** ISO time of the choice, kept as documentation of consent. */
  date: string;
  version: number;
};

export const CONSENT_VERSION = 1;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const KEY = "boulevard-cookie-consent";
export const OPEN_EVENT = "boulevard:open-cookie-settings";
const CHANGE_EVENT = "boulevard:consent-change";

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Consent;
    if (parsed.version !== CONSENT_VERSION) return null;
    // Consent is asked again after 12 months (as stated in the cookie policy).
    const age = Date.now() - new Date(parsed.date).getTime();
    return age >= 0 && age < MAX_AGE_MS ? parsed : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: Pick<Consent, "statistics" | "marketing">) {
  const value: Consent = { ...choice, date: new Date().toISOString(), version: CONSENT_VERSION };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* private mode: consent lives for this page view only */
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: value }));
  return value;
}

export function onConsentChange(cb: (c: Consent) => void) {
  const handler = (e: Event) => cb((e as CustomEvent<Consent>).detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
