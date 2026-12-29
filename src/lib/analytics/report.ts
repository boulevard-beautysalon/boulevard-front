import "server-only";
import { ensureSchema, sql } from "./db";
import { CHANNELS } from "./channels";
import { ANALYTICS } from "./config";

export type PeriodKey = "7d" | "30d" | "90d" | "month" | "prev" | "year" | "all";
export const PERIODS: PeriodKey[] = ["7d", "30d", "90d", "month", "prev", "year", "all"];

export type Range = { key: PeriodKey; from: string; to: string }; // [from, to) as YYYY-MM-DD

const iso = (d: Date) => d.toISOString().slice(0, 10);
const TZ = ANALYTICS.timeZone;

/** Today's date in the salon's time zone. */
function today(): Date {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
  return new Date(`${s}T00:00:00Z`);
}

export function rangeFor(key: string | undefined): Range {
  const k: PeriodKey = PERIODS.find((p) => p === key) ?? "30d";
  const t = today();
  const tomorrow = new Date(t.getTime() + 86400000);
  const daysBack = (n: number) => new Date(tomorrow.getTime() - n * 86400000);
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth();
  switch (k) {
    case "7d":
      return { key: k, from: iso(daysBack(7)), to: iso(tomorrow) };
    case "90d":
      return { key: k, from: iso(daysBack(90)), to: iso(tomorrow) };
    case "month":
      return { key: k, from: iso(new Date(Date.UTC(y, m, 1))), to: iso(tomorrow) };
    case "prev":
      return { key: k, from: iso(new Date(Date.UTC(y, m - 1, 1))), to: iso(new Date(Date.UTC(y, m, 1))) };
    case "year":
      return { key: k, from: iso(new Date(Date.UTC(y, 0, 1))), to: iso(tomorrow) };
    case "all":
      return { key: k, from: "2026-01-01", to: iso(tomorrow) };
    default:
      return { key: "30d", from: iso(daysBack(30)), to: iso(tomorrow) };
  }
}

export type ChannelRow = {
  channel: string;
  visits: number;
  bookingClicks: number;
  /** Bookings confirmed on the thank-you page. */
  booked: number;
  /** Bookings entered by hand (phone, Instagram DM, walk-ins…). */
  manualBookings: number;
  spend: number;
  /** Online sales (gift cards). */
  sales: number;
  salesRevenue: number;
  /** Sales + entered revenue + bookings × average ticket where no revenue was entered. */
  revenue: number;
};
export type ServiceRow = { service: string; clicks: number; booked: number; channels: { channel: string; clicks: number }[] };
export type PageRow = { page: string; visits: number; clicks: number };
export type CampaignRow = { source: string; medium: string; campaign: string; visits: number; clicks: number };
export type DayRow = { day: string; visits: number; clicks: number; booked: number };
export type SpendEntry = { id: number; month: string; channel: string; campaign: string | null; amount: number; note: string | null };
export type ResultEntry = { id: number; month: string; channel: string; bookings: number; revenue: number | null; note: string | null };

export type Totals = {
  visits: number;
  pages: number;
  bookingClicks: number;
  booked: number;
  manualBookings: number;
  spend: number;
  sales: number;
  salesRevenue: number;
  revenue: number;
};

export type Report = {
  range: Range;
  avgTicket: number;
  totals: Totals;
  otherClicks: { kind: string; clicks: number }[];
  byChannel: ChannelRow[];
  byService: ServiceRow[];
  clickPages: PageRow[];
  landings: PageRow[];
  campaigns: CampaignRow[];
  daily: DayRow[];
  devices: { device: string; visits: number }[];
  browsers: { browser: string; visits: number; booked: number }[];
  /** Completed online bookings by how their source is known: exact, matched by time, unknown. */
  matchQuality: { exact: number; time: number; unknown: number };
  /** Visits and completed bookings by the visitor's statistics-cookie answer (yes / no / none = not answered). */
  consent: { consent: string; visits: number; booked: number }[];
  spend: SpendEntry[];
  results: ResultEntry[];
};

const n = (v: unknown) => Number(v ?? 0) || 0;

/**
 * Monthly spend/bookings are prorated by days: the share of the month's days (up to
 * today, so the running month counts in full) that fall inside [from, to).
 */
const OVERLAP = (from: string, to: string, todayIso: string) => `
  greatest(0, (least((month + interval '1 month')::date, '${to}'::date, '${todayIso}'::date + 1) - greatest(month, '${from}'::date)))::numeric
  / greatest(1, least((month + interval '1 month')::date, '${todayIso}'::date + 1) - month)`;

export const SETTING_AVG_TICKET = "avg_ticket";

export async function loadReport(range: Range): Promise<Report> {
  await ensureSchema();
  const db = sql();
  const { from, to } = range;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) throw new Error("bad range");
  const local = (col: string) => db.unsafe(`(${col} at time zone '${TZ}')::date`);
  const inRange = (col: string) => db`${local(col)} >= ${from}::date and ${local(col)} < ${to}::date`;
  const overlap = () => db.unsafe(OVERLAP(from, to, iso(today())));

  const settings = await db`select value from bv_settings where key = ${SETTING_AVG_TICKET}`;
  const avgTicket = n(settings[0]?.value);

  const [visitsByCh, eventsByCh, spendByCh, resultsByCh, salesByCh, other, services, clickPages, landings, campaigns, daily, devices, totalsV, spendRows, resultRows, browsers, quality, consent] =
    await Promise.all([
      db`select channel, count(*)::int as visits from bv_visits where ${inRange("started_at")} group by channel`,
      db`select channel, count(*) filter (where kind = 'booking')::int as clicks, count(*) filter (where kind = 'booked')::int as booked
         from bv_events where kind in ('booking','booked') and ${inRange("at")} group by channel`,
      db`select channel, sum(amount * ${overlap()})::float as spend from bv_spend group by channel`,
      db`select channel, sum(bookings * ${overlap()})::float as bookings,
           sum(coalesce(revenue, bookings * ${avgTicket}) * ${overlap()})::float as revenue
         from bv_results group by channel`,
      db`select channel, count(*)::int as sales, sum(amount)::float as revenue from bv_sales where ${inRange("at")} group by channel`,
      db`select kind, count(*)::int as clicks from bv_events where kind not in ('booking','booked') and ${inRange("at")} group by kind order by clicks desc`,
      db`select coalesce(service, '') as service, channel,
           count(*) filter (where kind = 'booking')::int as clicks, count(*) filter (where kind = 'booked')::int as booked
         from bv_events where kind in ('booking','booked') and ${inRange("at")} group by 1, 2`,
      db`select page, count(*)::int as clicks from bv_events where kind = 'booking' and ${inRange("at")}
         group by page order by clicks desc limit 15`,
      db`select v.landing as page, count(*)::int as visits, count(distinct e.visit_id)::int as clicks
         from bv_visits v left join bv_events e on e.visit_id = v.id and e.kind = 'booking'
         where ${inRange("v.started_at")} group by v.landing order by visits desc limit 15`,
      db`select coalesce(v.utm_source,'') as source, coalesce(v.utm_medium,'') as medium, coalesce(v.utm_campaign,'') as campaign,
           count(*)::int as visits, count(distinct e.visit_id)::int as clicks
         from bv_visits v left join bv_events e on e.visit_id = v.id and e.kind = 'booking'
         where v.utm_source is not null and ${inRange("v.started_at")}
         group by 1,2,3 order by visits desc limit 20`,
      db`with days as (
           select d::date as day from generate_series(
             greatest(${from}::date, (select coalesce(min(${local("started_at")}), ${from}::date) from bv_visits)),
             ${to}::date - 1, interval '1 day') d),
         v as (select ${local("started_at")} as day, count(*) as c from bv_visits where ${inRange("started_at")} group by 1),
         e as (select ${local("at")} as day, count(*) filter (where kind = 'booking') as clicks, count(*) filter (where kind = 'booked') as booked
               from bv_events where kind in ('booking','booked') and ${inRange("at")} group by 1)
         select days.day::text as day, coalesce(v.c,0)::int as visits, coalesce(e.clicks,0)::int as clicks, coalesce(e.booked,0)::int as booked
         from days left join v on v.day = days.day left join e on e.day = days.day order by days.day`,
      db`select coalesce(device,'?') as device, count(*)::int as visits from bv_visits where ${inRange("started_at")} group by 1 order by visits desc`,
      db`select count(*)::int as visits, coalesce(sum(pages),0)::int as pages from bv_visits where ${inRange("started_at")}`,
      db`select id, to_char(month,'YYYY-MM') as month, channel, campaign, amount::float as amount, note from bv_spend order by month desc, id desc limit 200`,
      db`select id, to_char(month,'YYYY-MM') as month, channel, bookings, revenue::float as revenue, note from bv_results order by month desc, id desc limit 200`,
      db`select coalesce(v.browser,'other') as browser, count(distinct v.id)::int as visits, count(e.id)::int as booked
         from bv_visits v left join bv_events e on e.visit_id = v.id and e.kind = 'booked'
         where ${inRange("v.started_at")} group by 1 order by visits desc`,
      db`select coalesce(match, case when channel = 'unknown' then 'unknown' else 'exact' end) as q, count(*)::int as n
         from bv_events where kind = 'booked' and ${inRange("at")} group by 1`,
      db`select coalesce(v.consent,'none') as consent, count(distinct v.id)::int as visits, count(e.id)::int as booked
         from bv_visits v left join bv_events e on e.visit_id = v.id and e.kind = 'booked'
         where ${inRange("v.started_at")} group by 1`,
    ]);

  const map = new Map<string, ChannelRow>();
  const row = (ch: string) => {
    let r = map.get(ch);
    if (!r)
      map.set(ch, (r = { channel: ch, visits: 0, bookingClicks: 0, booked: 0, manualBookings: 0, spend: 0, sales: 0, salesRevenue: 0, revenue: 0 }));
    return r;
  };
  for (const c of CHANNELS) row(c.key); // every channel is listed, like a full report
  for (const r of visitsByCh) row(r.channel).visits = n(r.visits);
  for (const r of eventsByCh) {
    row(r.channel).bookingClicks = n(r.clicks);
    row(r.channel).booked = n(r.booked);
  }
  for (const r of spendByCh) row(r.channel).spend = n(r.spend);
  for (const r of salesByCh) {
    row(r.channel).sales = n(r.sales);
    row(r.channel).salesRevenue = n(r.revenue);
  }
  const manualRevenue = new Map<string, number>();
  for (const r of resultsByCh) {
    row(r.channel).manualBookings = n(r.bookings);
    manualRevenue.set(r.channel, n(r.revenue));
  }
  for (const r of map.values()) r.revenue = r.salesRevenue + (manualRevenue.get(r.channel) ?? 0) + r.booked * avgTicket;

  const byChannel = finishChannels([...map.values()]);

  const svc = new Map<string, ServiceRow>();
  for (const r of services) {
    const s: ServiceRow = svc.get(r.service) ?? { service: r.service, clicks: 0, booked: 0, channels: [] };
    s.clicks += n(r.clicks);
    s.booked += n(r.booked);
    if (n(r.clicks)) s.channels.push({ channel: r.channel, clicks: n(r.clicks) });
    svc.set(r.service, s);
  }
  const byService = [...svc.values()]
    .map((s) => ({ ...s, channels: s.channels.sort((a, b) => b.clicks - a.clicks) }))
    .sort((a, b) => b.booked - a.booked || b.clicks - a.clicks);

  return {
    range,
    avgTicket,
    totals: totalsOf(byChannel, n(totalsV[0]?.visits), n(totalsV[0]?.pages)),
    otherClicks: other.map((r) => ({ kind: r.kind, clicks: n(r.clicks) })),
    byChannel,
    byService,
    clickPages: clickPages.map((r) => ({ page: r.page ?? "?", visits: 0, clicks: n(r.clicks) })),
    landings: landings.map((r) => ({ page: r.page ?? "?", visits: n(r.visits), clicks: n(r.clicks) })),
    campaigns: campaigns.map((r) => ({ source: r.source, medium: r.medium, campaign: r.campaign, visits: n(r.visits), clicks: n(r.clicks) })),
    daily: daily.map((r) => ({ day: r.day, visits: n(r.visits), clicks: n(r.clicks), booked: n(r.booked) })),
    devices: devices.map((r) => ({ device: r.device, visits: n(r.visits) })),
    browsers: browsers.map((r) => ({ browser: r.browser, visits: n(r.visits), booked: n(r.booked) })),
    consent: consent.map((r) => ({ consent: r.consent, visits: n(r.visits), booked: n(r.booked) })),
    matchQuality: {
      exact: n(quality.find((r) => r.q === "exact")?.n),
      time: n(quality.find((r) => r.q === "time")?.n),
      unknown: n(quality.find((r) => r.q === "unknown")?.n),
    },
    spend: spendRows.map((r) => ({ id: n(r.id), month: r.month, channel: r.channel, campaign: r.campaign, amount: n(r.amount), note: r.note })),
    results: resultRows.map((r) => ({ id: n(r.id), month: r.month, channel: r.channel, bookings: n(r.bookings), revenue: r.revenue == null ? null : n(r.revenue), note: r.note })),
  };
}

/** Busiest channels first; channels with no data at all go to the bottom in their fixed order. */
function finishChannels(rows: ChannelRow[]): ChannelRow[] {
  const order = new Map<string, number>(CHANNELS.map((c, i) => [c.key, i]));
  const weight = (r: ChannelRow) => r.revenue * 1e6 + (r.booked + r.manualBookings) * 1e4 + r.bookingClicks * 100 + r.visits + r.spend;
  return rows.sort((a, b) => weight(b) - weight(a) || (order.get(a.channel) ?? 99) - (order.get(b.channel) ?? 99));
}

function totalsOf(rows: ChannelRow[], visits: number, pages: number): Totals {
  const sum = (k: keyof ChannelRow) => rows.reduce((acc, r) => acc + (r[k] as number), 0);
  return {
    visits,
    pages,
    bookingClicks: sum("bookingClicks"),
    booked: sum("booked"),
    manualBookings: sum("manualBookings"),
    spend: sum("spend"),
    sales: sum("sales"),
    salesRevenue: sum("salesRevenue"),
    revenue: sum("revenue"),
  };
}

/** Sample numbers for the preview before a database is connected. Clearly marked as demo in the UI. */
export function demoReport(range: Range): Report {
  const avgTicket = 520;
  const days: DayRow[] = [];
  const start = new Date(`${range.from}T00:00:00Z`).getTime();
  const end = new Date(`${range.to}T00:00:00Z`).getTime();
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let t = start; t < end; t += 86400000) {
    const wd = new Date(t).getUTCDay();
    const base = wd === 0 ? 18 : wd === 6 ? 30 : 38;
    const visits = Math.round(base + rnd() * 22);
    const clicks = Math.round(visits * (0.06 + rnd() * 0.05));
    days.push({ day: new Date(t).toISOString().slice(0, 10), visits, clicks, booked: Math.round(clicks * (0.45 + rnd() * 0.2)) });
  }
  const totalV = days.reduce((a, d) => a + d.visits, 0);
  const totalC = days.reduce((a, d) => a + d.clicks, 0);
  const totalB = days.reduce((a, d) => a + d.booked, 0);
  const scale = days.length / 30;
  // channel, visit share, click/booking share, spend per 30 days, gift sales per 30 days
  const share: [string, number, number, number, number][] = [
    ["google_organic", 0.33, 0.32, 3500, 2],
    ["google_maps", 0.2, 0.27, 0, 1],
    ["instagram_ads", 0.09, 0.08, 1500, 1],
    ["facebook_ads", 0.05, 0.04, 1000, 0],
    ["instagram", 0.12, 0.1, 0, 1],
    ["direct", 0.1, 0.09, 0, 0],
    ["chatgpt", 0.04, 0.05, 0, 0],
    ["gemini", 0.01, 0.01, 0, 0],
    ["partner", 0.03, 0.02, 0, 0],
    ["other_search", 0.02, 0.01, 0, 0],
  ];
  const rows: ChannelRow[] = CHANNELS.map((c) => {
    const s = share.find((x) => x[0] === c.key);
    const sales = s ? Math.round(s[4] * scale) : 0;
    return {
      channel: c.key,
      visits: s ? Math.round(totalV * s[1]) : 0,
      bookingClicks: s ? Math.round(totalC * s[2]) : 0,
      booked: s ? Math.round(totalB * s[2]) : 0,
      manualBookings: c.key === "instagram" ? Math.round(4 * scale) : 0,
      spend: s ? Math.round(s[3] * scale) : 0,
      sales,
      salesRevenue: sales * 500,
      revenue: 0,
    };
  });
  for (const r of rows) r.revenue = r.salesRevenue + (r.booked + r.manualBookings) * avgTicket;
  const byChannel = finishChannels(rows);
  const svc: [string, number][] = [
    ["/voksbehandling-horsens", 0.31],
    ["Voks / ansigt / krop (Body Care)", 0.14],
    ["/negle-horsens", 0.13],
    ["/lash-lift-horsens", 0.1],
    ["/brow-lamination-horsens", 0.08],
    ["/ansigtsbehandling-horsens", 0.08],
    ["/hydrafacial-horsens", 0.06],
    ["Bryn & vipper (Katya)", 0.05],
    ["/pedicure-horsens", 0.05],
  ];
  return {
    range,
    avgTicket,
    totals: totalsOf(byChannel, totalV, Math.round(totalV * 2.4)),
    otherClicks: [
      { kind: "instagram", clicks: Math.round(totalC * 0.4) },
      { kind: "course", clicks: Math.round(totalC * 0.15) },
      { kind: "gift", clicks: Math.round(totalC * 0.1) },
      { kind: "email", clicks: Math.round(totalC * 0.05) },
    ],
    byChannel,
    byService: svc.map(([service, s]) => ({
      service,
      clicks: Math.round(totalC * s),
      booked: Math.round(totalB * s),
      channels: [
        { channel: "google_organic", clicks: Math.round(totalC * s * 0.45) },
        { channel: "google_maps", clicks: Math.round(totalC * s * 0.3) },
        { channel: "instagram_ads", clicks: Math.round(totalC * s * 0.15) },
      ],
    })),
    clickPages: [
      { page: "/voksbehandling-horsens", visits: 0, clicks: Math.round(totalC * 0.28) },
      { page: "/services", visits: 0, clicks: Math.round(totalC * 0.2) },
      { page: "/", visits: 0, clicks: Math.round(totalC * 0.15) },
      { page: "/blog/brazilian-voks-guide", visits: 0, clicks: Math.round(totalC * 0.07) },
      { page: "/negle-horsens", visits: 0, clicks: Math.round(totalC * 0.07) },
    ],
    landings: [
      { page: "/", visits: Math.round(totalV * 0.35), clicks: Math.round(totalC * 0.3) },
      { page: "/voksbehandling-horsens", visits: Math.round(totalV * 0.15), clicks: Math.round(totalC * 0.22) },
      { page: "/blog/brazilian-voks-guide", visits: Math.round(totalV * 0.08), clicks: Math.round(totalC * 0.05) },
      { page: "/blog/hvad-koster-lash-lift", visits: Math.round(totalV * 0.06), clicks: Math.round(totalC * 0.04) },
      { page: "/en", visits: Math.round(totalV * 0.04), clicks: Math.round(totalC * 0.02) },
    ],
    campaigns: [
      { source: "google", medium: "organic", campaign: "gbp", visits: Math.round(totalV * 0.15), clicks: Math.round(totalC * 0.2) },
      { source: "facebook", medium: "paid", campaign: "voks-december", visits: Math.round(totalV * 0.14), clicks: Math.round(totalC * 0.12) },
      { source: "instagram", medium: "social", campaign: "bio_salon", visits: Math.round(totalV * 0.06), clicks: Math.round(totalC * 0.05) },
    ],
    daily: days,
    devices: [
      { device: "mobile", visits: Math.round(totalV * 0.78) },
      { device: "desktop", visits: Math.round(totalV * 0.18) },
      { device: "tablet", visits: Math.round(totalV * 0.04) },
    ],
    consent: [
      { consent: "yes", visits: Math.round(totalV * 0.46), booked: Math.round(totalB * 0.5) },
      { consent: "no", visits: Math.round(totalV * 0.31), booked: Math.round(totalB * 0.3) },
      { consent: "none", visits: Math.round(totalV * 0.23), booked: Math.round(totalB * 0.2) },
    ],
    matchQuality: { exact: Math.round(totalB * 0.68), time: Math.round(totalB * 0.27), unknown: totalB - Math.round(totalB * 0.68) - Math.round(totalB * 0.27) },
    browsers: [
      ["instagram_app", 0.27, 0.22],
      ["safari", 0.3, 0.34],
      ["chrome", 0.26, 0.28],
      ["facebook_app", 0.07, 0.06],
      ["samsung", 0.05, 0.05],
      ["edge", 0.03, 0.03],
      ["firefox", 0.02, 0.02],
    ].map(([browser, v, b]) => ({ browser: browser as string, visits: Math.round(totalV * (v as number)), booked: Math.round(totalB * (b as number)) })),
    spend: [
      { id: 1, month: range.from.slice(0, 7), channel: "instagram_ads", campaign: "voks-december", amount: 1500, note: "Demo" },
      { id: 3, month: range.from.slice(0, 7), channel: "facebook_ads", campaign: "voks-december", amount: 1000, note: "Demo" },
      { id: 2, month: range.from.slice(0, 7), channel: "google_organic", campaign: null, amount: 3500, note: "SEO (demo)" },
    ],
    results: [{ id: 1, month: range.from.slice(0, 7), channel: "instagram", bookings: 4, revenue: null, note: "Instagram Direct (demo)" }],
  };
}
