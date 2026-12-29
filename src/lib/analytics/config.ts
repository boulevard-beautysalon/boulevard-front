/**
 * Everything site-specific about the stats kit lives here, so the kit
 * (lib/analytics, components/shared/analytics, app/admin, app/api/t) can be
 * copied to another client site and adjusted in one place. See docs/analytics-kit.md.
 * Imported by client code too: no secrets here.
 */
export const ANALYTICS = {
  siteName: "Boulevard Beauty Salon",
  /** Public host without www; referrers from it count as internal. */
  ownHost: "boulevardsalon.dk",
  siteUrl: "https://www.boulevardsalon.dk",
  currency: "kr",
  timeZone: "Europe/Copenhagen",
  /** Links to the booking system. A click is a "booking click". */
  bookingHost: /(^|\.)planway\.com$/,
  /**
   * Booking system account (sub-domain) → service group, used when the click
   * is not on a service page, and on the thank-you page (?m=<sub-domain>).
   */
  bookingGroups: {
    "body-care": "Voks / ansigt / krop (Body Care)",
    manicure: "Negle (Ionela)",
    "lume-nails": "Negle (Anna)",
    "katia-breslavets": "Bryn & vipper (Katya)",
  } as Record<string, string>,
  /** Page the booking system sends clients to after a booking (Planway: "Ekstern bekræftelsesside"). */
  thankYouPath: "/tak",
  /** First path segments that are not service pages. */
  nonServiceRoots: ["", "services", "blog", "gavekort", "search", "om-os", "tak", "privatlivspolitik", "cookiepolitik", "handelsbetingelser"],
  /** Other outbound links worth counting. */
  courseHost: /(^|\.)learnwax\.eu$/,
  paymentHosts: ["buy.stripe.com", "checkout.stripe.com"],
};
