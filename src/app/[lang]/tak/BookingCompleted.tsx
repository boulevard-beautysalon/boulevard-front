"use client";

import { useEffect } from "react";
import { trackEvent } from "@/components/shared/consent/googleAnalytics";

/**
 * Sends the GA4 event "booking_completed" once per booking. `m` is the Planway
 * account the client booked in (body-care, manicure, lume-nails, katia-breslavets),
 * set in each account's external confirmation page URL.
 */
export default function BookingCompleted() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const account = (params.get("m") || "unknown").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    // A reload of the thank-you page must not count the booking twice.
    const key = `boulevard-booking-tracked:${account}:${params.toString()}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* private mode: track anyway */
    }
    trackEvent("booking_completed", { booking_account: account || "unknown", page_path: window.location.pathname });
  }, []);
  return null;
}
