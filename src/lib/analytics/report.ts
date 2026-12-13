import "server-only";
import { ensureSchema, sql } from "./db";

export type PeriodKey = "7d" | "30d" | "90d" | "month" | "prev" | "year" | "all";
export const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "7d", label: "7 днів" },
  { key: "30d", label: "30 днів" },
  { key: "90d", label: "90 днів" },
  { key: "month", label: "Цей місяць" },
  { key: "prev", label: "Минулий місяць" },
  { key: "year", label: "Цей рік" },
  { key: "all", label: "Весь час" },
];

export type Range = { key: PeriodKey; from: string; to: string }; // [from, to) as YYYY-MM-DD

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Today's date in Copenhagen (the salon's day boundaries). */
function todayCph(): Date {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date());
  return new Date(`${s}T00:00:00Z`);
}

export function rangeFor(key: string | undefined): Range {
  const k = (PERIODS.find((p) => p.key === key)?.key ?? "30d") as PeriodKey;
  const today = todayCph();
  const tomorrow = new Date(today.getTime() + 86400000);
  const daysBack = (n: number) => new Date(tomorrow.getTime() - n * 86400000);
  const y = today.getUTCFullYear();
  const m = today.getUTCMonth();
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
  spend: number;
  bookings: number;
  revenue: number;
};
export type ServiceRow = { service: string; clicks: number; channels: { channel: string; clicks: number }[] };
export type PageRow = { page: string; visits: number; clicks: number };
export type CampaignRow = { source: string; medium: string; campaign: string; visits: number; clicks: number };
export type DayRow = { day: string; visits: number; clicks: number };
export type SpendEntry = { id: number; month: string; channel: string; campaign: string | null; amount: number; note: string | null };
export type ResultEntry = { id: number; month: string; channel: string; bookings: number; revenue: number | null; note: string | null };

export type Report = {
  range: Range;
  totals: { visits: number; pages: number; bookingClicks: number; spend: number; bookings: number; revenue: number };
  otherClicks: { kind: string; clicks: number }[];
  byChannel: ChannelRow[];
  byService: ServiceRow[];
  clickPages: PageRow[];
  landings: PageRow[];
  campaigns: CampaignRow[];
  daily: DayRow[];
  devices: { device: string; visits: number }[];
  spend: SpendEntry[];
  results: ResultEntry[];
};

const n = (v: unknown) => Number(v ?? 0) || 0;

/**
 * Monthly spend/bookings are prorated by days: the share of the month's days (up to
 * today, so the running month counts in full) that fall inside [from, to).
 */
const OVERLAP = (from: string, to: string, today: string) => `
  greatest(0, (least((month + interval '1 month')::date, '${to}'::date, '${today}'::date + 1) - greatest(month, '${from}'::date)))::numeric
  / greatest(1, least((month + interval '1 month')::date, '${today}'::date + 1) - month)`;

export async function loadReport(range: Range): Promise<Report> {
  await ensureSchema();
  const db = sql();
  const { from, to } = range;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) throw new Error("bad range");
  const vWhere = db`(started_at at time zone 'Europe/Copenhagen')::date >= ${from}::date and (started_at at time zone 'Europe/Copenhagen')::date < ${to}::date`;
  const eWhere = db`(at at time zone 'Europe/Copenhagen')::date >= ${from}::date and (at at time zone 'Europe/Copenhagen')::date < ${to}::date`;
  const overlap = db.unsafe(OVERLAP(from, to, iso(todayCph())));

  const [visitsByCh, clicksByCh, spendByCh, resultsByCh, other, services, clickPages, landings, campaigns, daily, devices, totalsV, spendRows, resultRows] =
    await Promise.all([
      db`select channel, count(*)::int as visits from bv_visits where ${vWhere} group by channel`,
      db`select channel, count(*)::int as clicks from bv_events where kind = 'booking' and ${eWhere} group by channel`,
      db`select channel, sum(amount * ${overlap})::float as spend from bv_spend group by channel`,
      db`select channel, sum(bookings * ${overlap})::float as bookings, sum(coalesce(revenue,0) * ${overlap})::float as revenue from bv_results group by channel`,
      db`select kind, count(*)::int as clicks from bv_events where kind <> 'booking' and ${eWhere} group by kind order by clicks desc`,
      db`select coalesce(service, 'Інше') as service, channel, count(*)::int as clicks from bv_events
         where kind = 'booking' and ${eWhere} group by 1, 2`,
      db`select page, count(*)::int as clicks from bv_events where kind = 'booking' and ${eWhere}
         group by page order by clicks desc limit 15`,
      db`select v.landing as page, count(*)::int as visits,
           count(distinct e.visit_id)::int as clicks
         from bv_visits v left join bv_events e on e.visit_id = v.id and e.kind = 'booking'
         where ${db`(v.started_at at time zone 'Europe/Copenhagen')::date >= ${from}::date and (v.started_at at time zone 'Europe/Copenhagen')::date < ${to}::date`}
         group by v.landing order by visits desc limit 15`,
      db`select coalesce(v.utm_source,'') as source, coalesce(v.utm_medium,'') as medium, coalesce(v.utm_campaign,'') as campaign,
           count(*)::int as visits, count(distinct e.visit_id)::int as clicks
         from bv_visits v left join bv_events e on e.visit_id = v.id and e.kind = 'booking'
         where v.utm_source is not null and ${db`(v.started_at at time zone 'Europe/Copenhagen')::date >= ${from}::date and (v.started_at at time zone 'Europe/Copenhagen')::date < ${to}::date`}
         group by 1,2,3 order by visits desc limit 20`,
      db`select d::date::text as day,
           (select count(*)::int from bv_visits where (started_at at time zone 'Europe/Copenhagen')::date = d::date) as visits,
           (select count(*)::int from bv_events where kind = 'booking' and (at at time zone 'Europe/Copenhagen')::date = d::date) as clicks
         from generate_series(greatest(${from}::date, (select coalesce(min(started_at)::date, ${from}::date) from bv_visits)),
                              ${to}::date - 1, interval '1 day') d`,
      db`select coalesce(device,'?') as device, count(*)::int as visits from bv_visits where ${vWhere} group by 1 order by visits desc`,
      db`select count(*)::int as visits, coalesce(sum(pages),0)::int as pages from bv_visits where ${vWhere}`,
      db`select id, to_char(month,'YYYY-MM') as month, channel, campaign, amount::float as amount, note from bv_spend order by month desc, id desc limit 200`,
      db`select id, to_char(month,'YYYY-MM') as month, channel, bookings, revenue::float as revenue, note from bv_results order by month desc, id desc limit 200`,
    ]);

  const map = new Map<string, ChannelRow>();
  const row = (ch: string) => {
    let r = map.get(ch);
    if (!r) map.set(ch, (r = { channel: ch, visits: 0, bookingClicks: 0, spend: 0, bookings: 0, revenue: 0 }));
    return r;
  };
  for (const r of visitsByCh) row(r.channel).visits = n(r.visits);
  for (const r of clicksByCh) row(r.channel).bookingClicks = n(r.clicks);
  for (const r of spendByCh) if (n(r.spend)) row(r.channel).spend = n(r.spend);
  for (const r of resultsByCh) {
    if (n(r.bookings) || n(r.revenue)) {
      row(r.channel).bookings = n(r.bookings);
      row(r.channel).revenue = n(r.revenue);
    }
  }
  const byChannel = [...map.values()].sort((a, b) => b.visits - a.visits || b.bookingClicks - a.bookingClicks);

  const svc = new Map<string, ServiceRow>();
  for (const r of services) {
    const s: ServiceRow = svc.get(r.service) ?? { service: r.service, clicks: 0, channels: [] };
    s.clicks += n(r.clicks);
    s.channels.push({ channel: r.channel, clicks: n(r.clicks) });
    svc.set(r.service, s);
  }
  const byService = [...svc.values()]
    .map((s) => ({ ...s, channels: s.channels.sort((a, b) => b.clicks - a.clicks) }))
    .sort((a, b) => b.clicks - a.clicks);

  const sum = (k: keyof ChannelRow) => byChannel.reduce((acc, r) => acc + (r[k] as number), 0);

  return {
    range,
    totals: {
      visits: n(totalsV[0]?.visits),
      pages: n(totalsV[0]?.pages),
      bookingClicks: sum("bookingClicks"),
      spend: sum("spend"),
      bookings: sum("bookings"),
      revenue: sum("revenue"),
    },
    otherClicks: other.map((r) => ({ kind: r.kind, clicks: n(r.clicks) })),
    byChannel,
    byService,
    clickPages: clickPages.map((r) => ({ page: r.page ?? "?", visits: 0, clicks: n(r.clicks) })),
    landings: landings.map((r) => ({ page: r.page ?? "?", visits: n(r.visits), clicks: n(r.clicks) })),
    campaigns: campaigns.map((r) => ({ source: r.source, medium: r.medium, campaign: r.campaign, visits: n(r.visits), clicks: n(r.clicks) })),
    daily: daily.map((r) => ({ day: r.day, visits: n(r.visits), clicks: n(r.clicks) })),
    devices: devices.map((r) => ({ device: r.device, visits: n(r.visits) })),
    spend: spendRows.map((r) => ({ id: n(r.id), month: r.month, channel: r.channel, campaign: r.campaign, amount: n(r.amount), note: r.note })),
    results: resultRows.map((r) => ({ id: n(r.id), month: r.month, channel: r.channel, bookings: n(r.bookings), revenue: r.revenue == null ? null : n(r.revenue), note: r.note })),
  };
}

/** Sample numbers for the preview before a database is connected. Clearly marked as demo in the UI. */
export function demoReport(range: Range): Report {
  const days: DayRow[] = [];
  const start = new Date(`${range.from}T00:00:00Z`).getTime();
  const end = new Date(`${range.to}T00:00:00Z`).getTime();
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let t = start; t < end; t += 86400000) {
    const wd = new Date(t).getUTCDay();
    const base = wd === 0 ? 18 : wd === 6 ? 30 : 38;
    const visits = Math.round(base + rnd() * 22);
    days.push({ day: new Date(t).toISOString().slice(0, 10), visits, clicks: Math.round(visits * (0.06 + rnd() * 0.05)) });
  }
  const totalV = days.reduce((a, d) => a + d.visits, 0);
  const totalC = days.reduce((a, d) => a + d.clicks, 0);
  const scale = days.length / 30;
  const share: [string, number, number, number, number, number][] = [
    // channel, visit share, click share, spend/30d, bookings/30d, revenue/30d
    ["google_organic", 0.34, 0.33, 3500, 18, 9900],
    ["google_maps", 0.2, 0.27, 0, 14, 7300],
    ["meta_ads", 0.14, 0.12, 2500, 6, 3100],
    ["instagram", 0.12, 0.1, 0, 5, 2400],
    ["direct", 0.1, 0.09, 0, 0, 0],
    ["ai", 0.05, 0.06, 0, 2, 1200],
    ["partner", 0.03, 0.02, 0, 0, 0],
    ["other_search", 0.02, 0.01, 0, 0, 0],
  ];
  const byChannel = share.map(([channel, vs, cs, sp, bk, rv]) => ({
    channel,
    visits: Math.round(totalV * vs),
    bookingClicks: Math.round(totalC * cs),
    spend: Math.round(sp * scale),
    bookings: Math.round(bk * scale),
    revenue: Math.round(rv * scale),
  }));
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
  const sum = (k: keyof ChannelRow) => byChannel.reduce((a, r) => a + (r[k] as number), 0);
  return {
    range,
    totals: { visits: totalV, pages: Math.round(totalV * 2.4), bookingClicks: totalC, spend: sum("spend"), bookings: sum("bookings"), revenue: sum("revenue") },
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
      channels: [
        { channel: "google_organic", clicks: Math.round(totalC * s * 0.45) },
        { channel: "google_maps", clicks: Math.round(totalC * s * 0.3) },
        { channel: "meta_ads", clicks: Math.round(totalC * s * 0.15) },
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
    spend: [
      { id: 1, month: range.from.slice(0, 7), channel: "meta_ads", campaign: "voks-december", amount: 2500, note: "Demo" },
      { id: 2, month: range.from.slice(0, 7), channel: "google_organic", campaign: null, amount: 3500, note: "SEO (demo)" },
    ],
    results: [{ id: 1, month: range.from.slice(0, 7), channel: "google_maps", bookings: 14, revenue: 7300, note: "Demo" }],
  };
}
