import Link from "next/link";
import { cookies } from "next/headers";
import { CHANNELS } from "@/lib/analytics/channels";
import { adminPassword, isAdmin } from "@/lib/analytics/auth";
import { databaseUrl } from "@/lib/analytics/db";
import { PERIODS, demoReport, loadReport, rangeFor, type Report } from "@/lib/analytics/report";
import { ADMIN_DICT, ADMIN_LANGS, LANG_COOKIE, channelLabel, toAdminLang, type AdminDict, type AdminLang } from "@/lib/analytics/i18n";
import { ANALYTICS } from "@/lib/analytics/config";
import BarChart from "./BarChart";
import { addResult, addSpend, deleteResult, deleteSpend, login, logout, setAvgTicket } from "./actions";

export const dynamic = "force-dynamic";

/** Number helpers in the dashboard language. */
function formatters(locale: string) {
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const kr = (v: number) => `${nf.format(Math.round(v))} ${ANALYTICS.currency}`;
  return {
    n: (v: number) => nf.format(v),
    n1: (v: number) => nf1.format(v),
    kr,
    pct: (a: number, b: number) => (b > 0 ? `${nf1.format((a / b) * 100)}%` : "—"),
    per: (spend: number, count: number) => (spend > 0 && count > 0 ? kr(spend / count) : "—"),
    roas: (revenue: number, spend: number) => (spend > 0 ? `${nf1.format(revenue / spend)}×` : "—"),
  };
}

/** "/voksbehandling-horsens" → "Voksbehandling"; labels from booking groups stay as they are. */
function serviceLabel(s: string, other: string) {
  if (!s) return other;
  if (!s.startsWith("/")) return s;
  const base = s.replace(/^\/(en\/)?/, "").replace(/-horsens$/, "").replace(/-/g, " ");
  return base.charAt(0).toUpperCase() + base.slice(1) + (s.startsWith("/en/") ? " (EN)" : "");
}

const card = "rounded-[16px] border border-[#e3e3df] bg-white p-5";
const th = "px-3 py-2 text-left text-[11px] font-medium uppercase tracking-[0.05em] text-[#666]";
const td = "px-3 py-2 align-top tabular-nums whitespace-nowrap";
const input = "h-10 rounded-[10px] border border-[#d6d6d1] bg-white px-3 text-[14px] outline-none focus:border-[#1d1a18]";
const button = "h-10 cursor-pointer rounded-full bg-[#1d1a18] px-5 text-[13px] text-white hover:bg-black";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const p = typeof sp.p === "string" ? sp.p : undefined;
  const lang = toAdminLang((await cookies()).get(LANG_COOKIE)?.value);
  const d = ADMIN_DICT[lang];
  const hasDb = !!databaseUrl();
  const hasPassword = !!adminPassword();

  // Before a database is connected the page shows demo numbers only (nothing private), so it can be previewed.
  if (hasDb) {
    if (!hasPassword) return <Notice title={d.noPassword.title}>{d.noPassword.text}</Notice>;
    if (!(await isAdmin())) return <Login error={sp.error === "1"} d={d} lang={lang} />;
  }

  const range = rangeFor(p);
  let report: Report;
  let loadError: string | null = null;
  try {
    report = hasDb ? await loadReport(range) : demoReport(range);
  } catch (e) {
    console.error("[stats] report failed", e);
    loadError = d.dbError;
    report = demoReport(range);
  }
  const f = formatters(d.locale);
  const ch = (key: string) => channelLabel(key, lang);
  const demo = !hasDb || !!loadError;
  const t = report.totals;
  const bookings = t.booked + t.manualBookings;
  const monthNow = new Date().toISOString().slice(0, 7);
  const period = report.range.key;

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] uppercase tracking-[0.08em] text-[#666]">{ANALYTICS.siteName}</p>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight">{d.title}</h1>
          <p className="mt-1 text-[13px] text-[#666]">
            {fmtDate(report.range.from)} – {fmtDate(addDays(report.range.to, -1))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex flex-wrap gap-1 rounded-[20px] border border-[#e3e3df] bg-white p-1 sm:rounded-full">
            {PERIODS.map((key) => (
              <Link
                key={key}
                href={`/admin?p=${key}`}
                className={`rounded-full px-3 py-1.5 text-[13px] ${key === period ? "bg-[#1d1a18] text-white" : "text-[#1d1a18] hover:bg-[#f0f0ec]"}`}
              >
                {d.periods[key]}
              </Link>
            ))}
          </nav>
          <LangSwitch lang={lang} period={period} />
          {hasDb && (
            <form action={logout}>
              <button className="h-9 cursor-pointer rounded-full border border-[#d6d6d1] bg-white px-4 text-[13px] hover:bg-[#f0f0ec]">{d.logout}</button>
            </form>
          )}
        </div>
      </header>

      {demo && (
        <div className="mb-6 rounded-[14px] border border-[#f2c66d] bg-[#fff6df] px-4 py-3 text-[13px] leading-relaxed">
          <b>{d.demoTitle}</b> {loadError ?? d.demoText} {d.demoAfter}
        </div>
      )}

      {/* KPIs */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={d.kpi.visits} value={f.n(t.visits)} hint={d.kpi.pagesPerVisit(f.n1(t.visits ? t.pages / t.visits : 0))} />
        <Kpi label={d.kpi.clicks} value={f.n(t.bookingClicks)} hint={d.kpi.ofVisits(f.pct(t.bookingClicks, t.visits))} />
        <Kpi label={d.kpi.bookings} value={f.n(bookings)} hint={d.kpi.bookingsHint(f.n(t.booked), f.n(Math.round(t.manualBookings)))} />
        <Kpi label={d.kpi.conversion} value={f.pct(bookings, t.visits)} hint={d.kpi.conversionHint} />
        <Kpi label={d.kpi.spend} value={f.kr(t.spend)} hint={d.kpi.spendHint} />
        <Kpi label={d.kpi.cac} value={f.per(t.spend, bookings)} hint={d.kpi.cacHint} />
        <Kpi
          label={d.kpi.revenue}
          value={f.kr(t.revenue)}
          hint={t.sales ? d.kpi.revenueGift(f.kr(t.salesRevenue)) : report.avgTicket ? d.kpi.revenueAvg(f.kr(report.avgTicket)) : d.kpi.revenueNoAvg}
        />
        <Kpi label={d.kpi.roas} value={f.roas(t.revenue, t.spend)} hint={d.kpi.roasHint} />
      </section>

      {/* Daily */}
      <section className={`${card} mt-4 grid gap-6 md:grid-cols-2`}>
        <BarChart label={d.chartVisits} color="#257de0" data={report.daily.map((x) => ({ day: x.day, value: x.visits }))} />
        <BarChart label={d.chartBookings} color="#f47230" data={report.daily.map((x) => ({ day: x.day, value: x.booked }))} />
      </section>

      {/* Channels */}
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold">{d.channels.title}</h2>
        <p className="mt-1 text-[13px] text-[#666]">{d.channels.text}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-[14px]">
            <thead className="border-b border-[#e3e3df]">
              <tr>
                <th className={th}>{d.channels.channel}</th>
                {[d.channels.visits, d.channels.clicks, d.channels.bookings, d.channels.conversion, d.channels.spend, d.channels.cac, d.channels.roas, d.channels.revenue, d.channels.share].map((h) => (
                  <th key={h} className={`${th} text-right`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.byChannel.map((r) => {
                const b = r.booked + r.manualBookings;
                const empty = !r.visits && !r.bookingClicks && !b && !r.spend && !r.revenue;
                return (
                  <tr key={r.channel} className={`border-b border-[#f0f0ec] last:border-0 ${empty ? "text-[#aaa]" : ""}`}>
                    <td className={`${td} font-medium`}>{ch(r.channel)}</td>
                    <td className={`${td} text-right`}>{f.n(r.visits)}</td>
                    <td className={`${td} text-right`}>{f.n(r.bookingClicks)}</td>
                    <td className={`${td} text-right`}>
                      <ShareBar value={b} max={Math.max(...report.byChannel.map((x) => x.booked + x.manualBookings), 1)} label={f.n(Math.round(b))} />
                    </td>
                    <td className={`${td} text-right`}>{f.pct(b, r.visits)}</td>
                    <td className={`${td} text-right`}>{f.kr(r.spend)}</td>
                    <td className={`${td} text-right font-medium`}>{r.spend > 0 ? f.per(r.spend, b) : b ? f.kr(0) : "—"}</td>
                    <td className={`${td} text-right`}>{f.roas(r.revenue, r.spend)}</td>
                    <td className={`${td} text-right`}>{f.kr(r.revenue)}</td>
                    <td className={`${td} text-right`}>{f.pct(r.revenue, t.revenue)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-[#e3e3df] font-semibold">
              <tr>
                <td className={td}>{d.channels.total}</td>
                <td className={`${td} text-right`}>{f.n(t.visits)}</td>
                <td className={`${td} text-right`}>{f.n(t.bookingClicks)}</td>
                <td className={`${td} text-right`}>{f.n(Math.round(bookings))}</td>
                <td className={`${td} text-right`}>{f.pct(bookings, t.visits)}</td>
                <td className={`${td} text-right`}>{f.kr(t.spend)}</td>
                <td className={`${td} text-right`}>{f.per(t.spend, bookings)}</td>
                <td className={`${td} text-right`}>{f.roas(t.revenue, t.spend)}</td>
                <td className={`${td} text-right`}>{f.kr(t.revenue)}</td>
                <td className={`${td} text-right`}>{t.revenue ? "100%" : "—"}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Services */}
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold">{d.services.title}</h2>
        <p className="mt-1 text-[13px] text-[#666]">{d.services.text}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead className="border-b border-[#e3e3df]">
              <tr>
                <th className={th}>{d.services.service}</th>
                <th className={`${th} text-right`}>{d.services.clicks}</th>
                <th className={`${th} text-right`}>{d.services.bookings}</th>
                <th className={th}>{d.services.from}</th>
              </tr>
            </thead>
            <tbody>
              {report.byService.length === 0 && (
                <tr>
                  <td className={td} colSpan={4}>
                    {d.services.empty}
                  </td>
                </tr>
              )}
              {report.byService.map((s) => (
                <tr key={s.service} className="border-b border-[#f0f0ec] last:border-0">
                  <td className={`${td} font-medium`}>{serviceLabel(s.service, d.services.other)}</td>
                  <td className={`${td} text-right`}>
                    <ShareBar value={s.clicks} max={Math.max(...report.byService.map((x) => x.clicks), 1)} label={f.n(s.clicks)} />
                  </td>
                  <td className={`${td} text-right font-medium`}>{s.booked ? f.n(s.booked) : "—"}</td>
                  <td className={`${td} whitespace-normal text-[13px] text-[#555]`}>
                    {s.channels
                      .slice(0, 3)
                      .map((c) => `${ch(c.channel)} ${c.clicks}`)
                      .join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SimpleTable
          title={d.landings.title}
          hint={d.landings.hint}
          head={[d.landings.page, d.landings.visits, d.landings.withClick]}
          rows={report.landings.map((r) => [r.page, f.n(r.visits), `${f.n(r.clicks)} (${f.pct(r.clicks, r.visits)})`])}
          empty={d.noData}
        />
        <SimpleTable
          title={d.clickPages.title}
          hint={d.clickPages.hint}
          head={[d.clickPages.page, d.clickPages.clicks]}
          rows={report.clickPages.map((r) => [r.page, f.n(r.clicks)])}
          empty={d.noData}
        />
        <SimpleTable
          title={d.campaigns.title}
          hint={d.campaigns.hint}
          head={[d.campaigns.source, d.campaigns.visits, d.campaigns.withClick]}
          rows={report.campaigns.map((r) => [[r.source, r.medium, r.campaign].filter(Boolean).join(" / "), f.n(r.visits), f.n(r.clicks)])}
          empty={d.noData}
        />
        <SimpleTable
          title={d.other.title}
          hint={d.other.hint}
          head={[d.other.action, d.other.clicks]}
          rows={[
            ...report.otherClicks.map((r) => [d.kinds[r.kind] ?? r.kind, f.n(r.clicks)]),
            ...report.devices.map((x) => [d.device(x.device), f.n(x.visits)]),
          ]}
          empty={d.noData}
        />
      </div>

      {/* Inputs */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="text-[18px] font-semibold">{d.spendForm.title}</h2>
          <p className="mt-1 text-[13px] text-[#666]">{d.spendForm.text}</p>
          <form action={addSpend} className="mt-4 grid grid-cols-2 gap-2">
            <input type="hidden" name="p" value={period} />
            <input className={input} type="month" name="month" defaultValue={monthNow} required aria-label={d.spendForm.month} />
            <ChannelSelect lang={lang} />
            <input className={input} name="amount" inputMode="decimal" placeholder={d.spendForm.amount} required aria-label={d.spendForm.amount} />
            <input className={input} name="campaign" placeholder={d.spendForm.campaign} aria-label={d.spendForm.campaign} />
            <input className={`${input} col-span-2`} name="note" placeholder={d.spendForm.note} aria-label={d.spendForm.note} />
            <button className={`${button} col-span-2`} disabled={demo}>
              {d.spendForm.add}
            </button>
          </form>
          <EntryList
            rows={report.spend.map((r) => ({
              id: r.id,
              text: `${r.month} · ${ch(r.channel)}${r.campaign ? ` · ${r.campaign}` : ""}`,
              value: f.kr(r.amount),
              note: r.note,
            }))}
            action={deleteSpend}
            period={period}
            disabled={demo}
            removeLabel={d.remove}
          />
        </section>

        <section className={card}>
          <h2 className="text-[18px] font-semibold">{d.resultsForm.title}</h2>
          <p className="mt-1 text-[13px] text-[#666]">{d.resultsForm.text}</p>
          <form action={addResult} className="mt-4 grid grid-cols-2 gap-2">
            <input type="hidden" name="p" value={period} />
            <input className={input} type="month" name="month" defaultValue={monthNow} required aria-label={d.spendForm.month} />
            <ChannelSelect lang={lang} />
            <input className={input} name="bookings" inputMode="numeric" placeholder={d.resultsForm.bookings} required aria-label={d.resultsForm.bookings} />
            <input className={input} name="revenue" inputMode="decimal" placeholder={d.resultsForm.revenue} aria-label={d.resultsForm.revenue} />
            <input className={`${input} col-span-2`} name="note" placeholder={d.spendForm.note} aria-label={d.spendForm.note} />
            <button className={`${button} col-span-2`} disabled={demo}>
              {d.resultsForm.add}
            </button>
          </form>
          <EntryList
            rows={report.results.map((r) => ({
              id: r.id,
              text: `${r.month} · ${ch(r.channel)}`,
              value: `${f.n(r.bookings)} ${d.resultsForm.unit}${r.revenue ? ` · ${f.kr(r.revenue)}` : ""}`,
              note: r.note,
            }))}
            action={deleteResult}
            period={period}
            disabled={demo}
            removeLabel={d.remove}
          />
        </section>
      </div>

      <section className={`${card} mt-4 flex flex-wrap items-end gap-4`}>
        <div className="min-w-[240px] flex-1">
          <h2 className="text-[16px] font-semibold">{d.avg.title}</h2>
          <p className="mt-1 text-[12px] text-[#666]">{d.avg.text(report.avgTicket ? f.kr(report.avgTicket) : d.avg.none)}</p>
        </div>
        <form action={setAvgTicket} className="flex gap-2">
          <input type="hidden" name="p" value={period} />
          <input className={input} name="avg" inputMode="decimal" placeholder={d.avg.placeholder} defaultValue={report.avgTicket || ""} aria-label={d.avg.title} required />
          <button className={button} disabled={demo}>
            {d.avg.save}
          </button>
        </form>
      </section>

      <SetupHelp d={d} />
      <UtmHelp d={d} />
    </div>
  );
}

function LangSwitch({ lang, period }: { lang: AdminLang; period: string }) {
  return (
    <nav className="flex gap-1 rounded-full border border-[#e3e3df] bg-white p-1" aria-label="Language">
      {ADMIN_LANGS.map((l) => (
        <a
          key={l}
          href={`/admin/lang?l=${l}&p=${period}`}
          hrefLang={l}
          title={ADMIN_DICT[l].langName}
          className={`rounded-full px-2.5 py-1.5 text-[12px] uppercase ${l === lang ? "bg-[#1d1a18] text-white" : "text-[#1d1a18] hover:bg-[#f0f0ec]"}`}
        >
          {l === "uk" ? "UA" : l}
        </a>
      ))}
    </nav>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={`${card} p-4`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#666]">{label}</p>
      <p className="mt-2 text-[24px] font-semibold leading-none tabular-nums">{value}</p>
      {hint && <p className="mt-2 text-[12px] text-[#777]">{hint}</p>}
    </div>
  );
}

function ShareBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-[#f0f0ec] sm:inline-block" aria-hidden>
        <span className="block h-full rounded-full bg-[#f47230]" style={{ width: `${Math.round((value / max) * 100)}%` }} />
      </span>
      <span className="w-10 text-right">{label}</span>
    </span>
  );
}

function SimpleTable({ title, hint, head, rows, empty }: { title: string; hint: string; head: string[]; rows: string[][]; empty: string }) {
  return (
    <section className={card}>
      <h2 className="text-[16px] font-semibold">{title}</h2>
      <p className="mt-1 text-[12px] text-[#666]">{hint}</p>
      <table className="mt-3 w-full border-collapse text-[13px]">
        <thead className="border-b border-[#e3e3df]">
          <tr>
            {head.map((h, i) => (
              <th key={h} className={`${th} ${i ? "text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td className={td} colSpan={head.length}>
                {empty}
              </td>
            </tr>
          )}
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-[#f0f0ec] last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`${td} ${j ? "text-right" : "whitespace-normal break-all"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function ChannelSelect({ lang }: { lang: AdminLang }) {
  return (
    <select className={input} name="channel" required aria-label="Channel" defaultValue="meta_ads">
      {CHANNELS.map((c) => (
        <option key={c.key} value={c.key}>
          {channelLabel(c.key, lang)}
        </option>
      ))}
    </select>
  );
}

function EntryList({
  rows,
  action,
  period,
  disabled,
  removeLabel,
}: {
  rows: { id: number; text: string; value: string; note: string | null }[];
  action: (fd: FormData) => Promise<void>;
  period: string;
  disabled: boolean;
  removeLabel: string;
}) {
  if (!rows.length) return null;
  return (
    <ul className="mt-4 divide-y divide-[#f0f0ec] text-[13px]">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center gap-3 py-2">
          <div className="flex-1">
            <p>{r.text}</p>
            {r.note && <p className="text-[12px] text-[#777]">{r.note}</p>}
          </div>
          <span className="tabular-nums font-medium">{r.value}</span>
          <form action={action}>
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="p" value={period} />
            <button className="cursor-pointer rounded-full px-2 text-[#999] hover:text-[#c0392b]" aria-label={removeLabel} title={removeLabel} disabled={disabled}>
              ×
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}

function SetupHelp({ d }: { d: AdminDict }) {
  const base = `${ANALYTICS.siteUrl}${ANALYTICS.thankYouPath}`;
  return (
    <section className={`${card} mt-4`}>
      <h2 className="text-[18px] font-semibold">{d.setup.title}</h2>
      <p className="mt-1 text-[13px] text-[#666]">{d.setup.text}</p>
      <ul className="mt-3 divide-y divide-[#f0f0ec] text-[13px]">
        {Object.entries(ANALYTICS.bookingGroups).map(([sub, label]) => (
          <li key={sub} className="py-2">
            <p className="font-medium">
              {sub}.planway.com — {label}
            </p>
            <code className="mt-1 block break-all rounded-[8px] bg-[#f4f4f2] px-2 py-1 text-[12px]">{`${base}?m=${sub}`}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}

function UtmHelp({ d }: { d: AdminDict }) {
  const site = `${ANALYTICS.siteUrl}/`;
  const links: [string, string][] = [
    [d.utm.gbp, `${site}?utm_source=google&utm_medium=organic&utm_campaign=gbp`],
    [d.utm.gbpWax, `${site}voksbehandling-horsens?utm_source=google&utm_medium=organic&utm_campaign=gbp_wax`],
    [d.utm.igSalon, `${site}?utm_source=instagram&utm_medium=social&utm_campaign=bio_salon`],
    [d.utm.igBodycare, `${site}voksbehandling-horsens?utm_source=instagram&utm_medium=social&utm_campaign=bio_bodycare`],
    [d.utm.meta, "utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}"],
    [d.utm.gads, d.utm.gadsText],
  ];
  return (
    <section className={`${card} mt-4`}>
      <h2 className="text-[18px] font-semibold">{d.utm.title}</h2>
      <p className="mt-1 text-[13px] text-[#666]">{d.utm.text}</p>
      <ul className="mt-3 divide-y divide-[#f0f0ec] text-[13px]">
        {links.map(([what, url]) => (
          <li key={what} className="py-2">
            <p className="font-medium">{what}</p>
            <code className="mt-1 block break-all rounded-[8px] bg-[#f4f4f2] px-2 py-1 text-[12px]">{url}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Login({ error, d, lang }: { error: boolean; d: AdminDict; lang: AdminLang }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-[360px]">
        <form action={login} className={card}>
          <p className="text-[12px] uppercase tracking-[0.08em] text-[#666]">{ANALYTICS.siteName}</p>
          <h1 className="mt-1 text-[22px] font-semibold">{d.login.title}</h1>
          <input className={`${input} mt-5 w-full`} type="password" name="password" placeholder={d.login.password} autoFocus required aria-label={d.login.password} />
          {error && <p className="mt-2 text-[13px] text-[#c0392b]">{d.login.wrong}</p>}
          <button className={`${button} mt-4 w-full`}>{d.login.enter}</button>
        </form>
        <div className="mt-3 flex justify-center">
          <LangSwitch lang={lang} period="30d" />
        </div>
      </div>
    </div>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className={`${card} max-w-[440px]`}>
        <h1 className="text-[20px] font-semibold">{title}</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[#555]">{children}</p>
      </div>
    </div>
  );
}

function addDays(day: string, n: number) {
  return new Date(new Date(`${day}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
}
function fmtDate(day: string) {
  return `${day.slice(8, 10)}.${day.slice(5, 7)}.${day.slice(0, 4)}`;
}
