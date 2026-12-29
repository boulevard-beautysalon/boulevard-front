/**
 * Google data from before the dashboard existed, as a fixed snapshot (read through
 * Windsor.ai on 29.12.2026): Search Console clicks/impressions for www.boulevardsalon.dk
 * and Google Business Profile actions for "Boulevard Beauty Salon". These are Google's
 * own counts, not bookings. Google reports with a delay, so the last days are missing
 * (null). Refresh by pulling the same fields again and replacing the rows.
 */
export type HistoryDay = {
  day: string;
  gscClicks: number;
  gscImpressions: number;
  gbpWebsite: number | null;
  gbpCalls: number | null;
  gbpDirections: number | null;
  gbpBookings: number | null;
  gbpImpressions: number | null;
};

export const GOOGLE_HISTORY: { asOf: string; days: HistoryDay[] } = {
  asOf: "2026-12-29",
  days: [
    { day: "2026-11-29", gscClicks: 4, gscImpressions: 122, gbpWebsite: 0, gbpCalls: 0, gbpDirections: 3, gbpBookings: 0, gbpImpressions: 60 },
    { day: "2026-11-30", gscClicks: 1, gscImpressions: 99, gbpWebsite: 2, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 55 },
    { day: "2026-12-01", gscClicks: 5, gscImpressions: 144, gbpWebsite: 7, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 63 },
    { day: "2026-12-02", gscClicks: 0, gscImpressions: 128, gbpWebsite: 8, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 66 },
    { day: "2026-12-03", gscClicks: 6, gscImpressions: 116, gbpWebsite: 4, gbpCalls: 0, gbpDirections: 6, gbpBookings: 0, gbpImpressions: 63 },
    { day: "2026-12-04", gscClicks: 0, gscImpressions: 100, gbpWebsite: 2, gbpCalls: 0, gbpDirections: 3, gbpBookings: 0, gbpImpressions: 65 },
    { day: "2026-12-05", gscClicks: 1, gscImpressions: 73, gbpWebsite: 3, gbpCalls: 0, gbpDirections: 12, gbpBookings: 0, gbpImpressions: 62 },
    { day: "2026-12-06", gscClicks: 2, gscImpressions: 96, gbpWebsite: 2, gbpCalls: 0, gbpDirections: 2, gbpBookings: 0, gbpImpressions: 69 },
    { day: "2026-12-07", gscClicks: 9, gscImpressions: 207, gbpWebsite: 7, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 81 },
    { day: "2026-12-08", gscClicks: 3, gscImpressions: 126, gbpWebsite: 4, gbpCalls: 0, gbpDirections: 1, gbpBookings: 0, gbpImpressions: 72 },
    { day: "2026-12-09", gscClicks: 5, gscImpressions: 125, gbpWebsite: 3, gbpCalls: 0, gbpDirections: 5, gbpBookings: 0, gbpImpressions: 52 },
    { day: "2026-12-10", gscClicks: 2, gscImpressions: 119, gbpWebsite: 5, gbpCalls: 0, gbpDirections: 1, gbpBookings: 0, gbpImpressions: 89 },
    { day: "2026-12-11", gscClicks: 2, gscImpressions: 112, gbpWebsite: 1, gbpCalls: 0, gbpDirections: 2, gbpBookings: 0, gbpImpressions: 65 },
    { day: "2026-12-12", gscClicks: 1, gscImpressions: 69, gbpWebsite: 0, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 84 },
    { day: "2026-12-13", gscClicks: 9, gscImpressions: 150, gbpWebsite: 3, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 72 },
    { day: "2026-12-14", gscClicks: 10, gscImpressions: 409, gbpWebsite: 4, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 71 },
    { day: "2026-12-15", gscClicks: 13, gscImpressions: 877, gbpWebsite: 4, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 93 },
    { day: "2026-12-16", gscClicks: 12, gscImpressions: 960, gbpWebsite: 3, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 73 },
    { day: "2026-12-17", gscClicks: 12, gscImpressions: 810, gbpWebsite: 2, gbpCalls: 0, gbpDirections: 4, gbpBookings: 0, gbpImpressions: 80 },
    { day: "2026-12-18", gscClicks: 22, gscImpressions: 831, gbpWebsite: 8, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 74 },
    { day: "2026-12-19", gscClicks: 18, gscImpressions: 761, gbpWebsite: 8, gbpCalls: 0, gbpDirections: 2, gbpBookings: 0, gbpImpressions: 76 },
    { day: "2026-12-20", gscClicks: 13, gscImpressions: 723, gbpWebsite: 4, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 76 },
    { day: "2026-12-21", gscClicks: 10, gscImpressions: 679, gbpWebsite: 9, gbpCalls: 0, gbpDirections: 3, gbpBookings: 0, gbpImpressions: 89 },
    { day: "2026-12-22", gscClicks: 8, gscImpressions: 729, gbpWebsite: 4, gbpCalls: 0, gbpDirections: 2, gbpBookings: 0, gbpImpressions: 74 },
    { day: "2026-12-23", gscClicks: 6, gscImpressions: 628, gbpWebsite: 1, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 54 },
    { day: "2026-12-24", gscClicks: 5, gscImpressions: 452, gbpWebsite: 1, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 38 },
    { day: "2026-12-25", gscClicks: 7, gscImpressions: 452, gbpWebsite: 2, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 76 },
    { day: "2026-12-26", gscClicks: 10, gscImpressions: 392, gbpWebsite: 7, gbpCalls: 0, gbpDirections: 0, gbpBookings: 0, gbpImpressions: 72 },
    { day: "2026-12-27", gscClicks: 7, gscImpressions: 500, gbpWebsite: null, gbpCalls: null, gbpDirections: null, gbpBookings: null, gbpImpressions: null },
  ],
};
