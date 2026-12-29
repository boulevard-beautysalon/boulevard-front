import Link from "next/link";
import { cookies } from "next/headers";
import { CHANNELS } from "@/lib/analytics/channels";
import { adminPassword, isAdmin } from "@/lib/analytics/auth";
import { databaseUrl } from "@/lib/analytics/db";
import { PERIODS, demoReport, loadReport, rangeFor, type Report } from "@/lib/analytics/report";
import { ADMIN_DICT, ADMIN_LANGS, LANG_COOKIE, THEME_COOKIE, channelLabel, toAdminLang, toAdminTheme, type AdminDict, type AdminLang, type AdminTheme } from "@/lib/analytics/i18n";
import { ANALYTICS } from "@/lib/analytics/config";
import BarChart from "./BarChart";
import { GOOGLE_HISTORY } from "@/lib/analytics/history";
import { addResult, addSpend, deleteResult, deleteSpend, login, logout, setAvgTicket } from "./actions";

export const dynamic = "force-dynamic";

const TABS = ["overview", "channels", "services", "pages", "spend", "history", "setup"] as const;
type Tab = (typeof TABS)[number];
const TAB_ICONS: Record<Tab, string> = { overview: "◧", channels: "⇢", services: "✦", pages: "▤", spend: "kr", history: "G", setup: "⚙" };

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

const card = "rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-5";
const th = "px-3 py-2 text-left text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--muted)]";
const td = "px-3 py-2 align-top tabular-nums whitespace-nowrap";
const input = "h-10 rounded-[10px] border border-[var(--line-strong)] bg-[var(--field)] px-3 text-[14px] text-[var(--fg)] outline-none placeholder:text-[var(--faint)] focus:border-[#8e1b2f]";
const button = "h-10 cursor-pointer rounded-full bg-[var(--fg)] px-5 text-[13px] font-medium text-[var(--bg)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const p = typeof sp.p === "string" ? sp.p : undefined;
  const tab: Tab = TABS.find((x) => x === sp.tab) ?? "overview";
  const jar = await cookies();
  const lang = toAdminLang(jar.get(LANG_COOKIE)?.value);
  const theme = toAdminTheme(jar.get(THEME_COOKIE)?.value);
  const d = ADMIN_DICT[lang];
  const hasDb = !!databaseUrl();
  const hasPassword = !!adminPassword();

  // Before a database is connected the page shows demo numbers only (nothing private), so it can be previewed.
  if (hasDb) {
    if (!hasPassword) return <Notice title={d.noPassword.title}>{d.noPassword.text}</Notice>;
    if (!(await isAdmin())) return <Login error={sp.error === "1"} d={d} lang={lang} theme={theme} />;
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
    <div className="min-h-dvh lg:flex">
      <Sidebar d={d} tab={tab} period={period} />
      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--bg)]/90 px-4 py-3 backdrop-blur sm:px-6">
          <p className="text-[13px] text-[var(--muted)]">
            <b className="font-semibold text-[var(--fg)]">{ANALYTICS.siteName}</b> · {fmtDate(report.range.from)} – {fmtDate(addDays(report.range.to, -1))}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeSwitch d={d} theme={theme} period={period} tab={tab} />
            <LangSwitch lang={lang} period={period} tab={tab} />
            {hasDb && (
              <form action={logout}>
                <button className="h-8 cursor-pointer rounded-full border border-[var(--line-strong)] px-4 text-[12px] text-[var(--text2)] hover:bg-[var(--hover)]">{d.logout}</button>
              </form>
            )}
          </div>
        </div>
        <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 lg:py-8">
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[26px] font-semibold leading-tight text-[var(--fg)]">{d.tabs[tab]}</h1>
            <nav className="flex flex-wrap gap-1 rounded-[18px] border border-[var(--line)] bg-[var(--card)] p-1 sm:rounded-full">
              {PERIODS.map((key) => (
                <Link
                  key={key}
                  href={`/admin?tab=${tab}&p=${key}`}
                  className={`rounded-full px-3 py-1.5 text-[13px] ${key === period ? "bg-[var(--fg)] text-[var(--bg)]" : "text-[var(--text2)] hover:bg-[var(--hover)]"}`}
                >
                  {d.periods[key]}
                </Link>
              ))}
            </nav>
          </header>

          {demo && tab !== "history" && (
            <div className="mb-6 rounded-[14px] border border-[var(--warn-line)] bg-[var(--warn-bg)] px-4 py-3 text-[13px] leading-relaxed text-[var(--warn-fg)]">
              <b>{d.demoTitle}</b> {loadError ?? d.demoText} {d.demoAfter}
            </div>
          )}

      {tab === "overview" && (
        <>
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

      <FreePaid d={d} report={report} f={f} />

      <UnitEconomics d={d} report={report} f={f} ch={ch} />

      {/* Daily */}
      <section className={`${card} mt-4 grid gap-6 md:grid-cols-2`}>
        <BarChart label={d.chartVisits} color="#338ced" data={report.daily.map((x) => ({ day: x.day, value: x.visits }))} />
        <BarChart label={d.chartBookings} color="#e76624" data={report.daily.map((x) => ({ day: x.day, value: x.booked }))} />
      </section>

        </>
      )}
      {(tab === "overview" || tab === "channels") && (
        <>
      {/* Channels */}
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold text-[var(--fg)]">{d.channels.title}</h2>
        <p className="mt-1 text-[13px] text-[var(--muted)]">{d.channels.text}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse text-[14px]">
            <thead className="border-b border-[var(--line)]">
              <tr>
                <th className={th}>{d.channels.channel}</th>
                {[d.channels.visits, d.channels.clicks, d.channels.bookings, d.channels.conversion, d.channels.spend, d.channels.cpc, d.channels.cac, d.channels.roas, d.channels.revenue, d.channels.profit, d.channels.share].map((h) => (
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
                  <tr key={r.channel} className={`border-b border-[var(--line-soft)] last:border-0 ${empty ? "text-[var(--faint)]" : ""}`}>
                    <td className={`${td} font-medium`}>{ch(r.channel)}</td>
                    <td className={`${td} text-right`}>{f.n(r.visits)}</td>
                    <td className={`${td} text-right`}>{f.n(r.bookingClicks)}</td>
                    <td className={`${td} text-right`}>
                      <ShareBar value={b} max={Math.max(...report.byChannel.map((x) => x.booked + x.manualBookings), 1)} label={f.n(Math.round(b))} />
                    </td>
                    <td className={`${td} text-right`}>{f.pct(b, r.visits)}</td>
                    <td className={`${td} text-right`}>{f.kr(r.spend)}</td>
                    <td className={`${td} text-right`}>{f.per(r.spend, r.bookingClicks)}</td>
                    <td className={`${td} text-right font-medium`}>{r.spend > 0 ? f.per(r.spend, b) : b ? f.kr(0) : "—"}</td>
                    <td className={`${td} text-right`}>{f.roas(r.revenue, r.spend)}</td>
                    <td className={`${td} text-right`}>{f.kr(r.revenue)}</td>
                    <td className={`${td} text-right ${r.revenue - r.spend < 0 ? "text-[var(--bad)]" : ""}`}>{empty ? "—" : f.kr(r.revenue - r.spend)}</td>
                    <td className={`${td} text-right`}>{f.pct(r.revenue, t.revenue)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-[var(--line)] font-semibold">
              <tr>
                <td className={td}>{d.channels.total}</td>
                <td className={`${td} text-right`}>{f.n(t.visits)}</td>
                <td className={`${td} text-right`}>{f.n(t.bookingClicks)}</td>
                <td className={`${td} text-right`}>{f.n(Math.round(bookings))}</td>
                <td className={`${td} text-right`}>{f.pct(bookings, t.visits)}</td>
                <td className={`${td} text-right`}>{f.kr(t.spend)}</td>
                <td className={`${td} text-right`}>{f.per(t.spend, t.bookingClicks)}</td>
                <td className={`${td} text-right`}>{f.per(t.spend, bookings)}</td>
                <td className={`${td} text-right`}>{f.roas(t.revenue, t.spend)}</td>
                <td className={`${td} text-right`}>{f.kr(t.revenue)}</td>
                <td className={`${td} text-right`}>{f.kr(t.revenue - t.spend)}</td>
                <td className={`${td} text-right`}>{t.revenue ? "100%" : "—"}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

        </>
      )}
      {tab === "channels" && (
        <div className="mt-4">
          <SimpleTable
            title={d.browsers.title}
            hint={d.browsers.hint}
            head={[d.browsers.browser, d.browsers.visits, d.browsers.booked]}
            rows={report.browsers.map((r) => [d.browsers.names[r.browser] ?? r.browser, `${f.n(r.visits)} (${f.pct(r.visits, t.visits)})`, f.n(r.booked)])}
            empty={d.noData}
          />
        </div>
      )}
      {(tab === "overview" || tab === "services") && (
        <>
      {/* Services */}
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold text-[var(--fg)]">{d.services.title}</h2>
        <p className="mt-1 text-[13px] text-[var(--muted)]">{d.services.text}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead className="border-b border-[var(--line)]">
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
                <tr key={s.service} className="border-b border-[var(--line-soft)] last:border-0">
                  <td className={`${td} font-medium`}>{serviceLabel(s.service, d.services.other)}</td>
                  <td className={`${td} text-right`}>
                    <ShareBar value={s.clicks} max={Math.max(...report.byService.map((x) => x.clicks), 1)} label={f.n(s.clicks)} />
                  </td>
                  <td className={`${td} text-right font-medium`}>{s.booked ? f.n(s.booked) : "—"}</td>
                  <td className={`${td} whitespace-normal text-[13px] text-[var(--muted)]`}>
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

        </>
      )}
      {tab === "pages" && (
        <>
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

        </>
      )}
      {tab === "spend" && (
        <>
      {/* Inputs */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="text-[18px] font-semibold text-[var(--fg)]">{d.spendForm.title}</h2>
          <p className="mt-1 text-[13px] text-[var(--muted)]">{d.spendForm.text}</p>
          <form action={addSpend} className="mt-4 grid grid-cols-2 gap-2">
            <input type="hidden" name="p" value={period} />
            <input type="hidden" name="tab" value={tab} />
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
          <h2 className="text-[18px] font-semibold text-[var(--fg)]">{d.resultsForm.title}</h2>
          <p className="mt-1 text-[13px] text-[var(--muted)]">{d.resultsForm.text}</p>
          <form action={addResult} className="mt-4 grid grid-cols-2 gap-2">
            <input type="hidden" name="p" value={period} />
            <input type="hidden" name="tab" value={tab} />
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
          <h2 className="text-[16px] font-semibold text-[var(--fg)]">{d.avg.title}</h2>
          <p className="mt-1 text-[12px] text-[var(--muted)]">{d.avg.text(report.avgTicket ? f.kr(report.avgTicket) : d.avg.none)}</p>
        </div>
        <form action={setAvgTicket} className="flex gap-2">
          <input type="hidden" name="p" value={period} />
            <input type="hidden" name="tab" value={tab} />
          <input className={input} name="avg" inputMode="decimal" placeholder={d.avg.placeholder} defaultValue={report.avgTicket || ""} aria-label={d.avg.title} required />
          <button className={button} disabled={demo}>
            {d.avg.save}
          </button>
        </form>
      </section>

        </>
      )}
          {tab === "history" && <GoogleHistory d={d} f={f} from={report.range.from} to={report.range.to} />}
          {tab === "setup" && (
            <>
              <SetupHelp d={d} />
              <UtmHelp d={d} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function Sidebar({ d, tab, period }: { d: AdminDict; tab: Tab; period: string }) {
  return (
    <aside className="border-b border-[var(--line)] bg-[var(--side)] lg:sticky lg:top-0 lg:h-dvh lg:w-[248px] lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="hidden px-5 pt-6 pb-5 lg:block">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">{ANALYTICS.siteName}</p>
        <p className="mt-1 text-[18px] font-semibold text-[var(--fg)]">{d.brand}</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 py-2 lg:flex-col lg:px-3 lg:py-0">
        {TABS.map((x) => (
          <Link
            key={x}
            href={`/admin?tab=${x}&p=${period}`}
            className={`flex shrink-0 items-center gap-3 rounded-[10px] border px-3 py-2.5 text-[14px] lg:py-3 ${
              x === tab ? "border-[#8e1b2f] bg-[var(--active)] font-semibold text-[var(--fg)]" : "border-transparent text-[var(--text2)] hover:bg-[var(--hover)]"
            }`}
          >
            <span className="w-5 text-center text-[13px] text-[var(--muted)]" aria-hidden>
              {TAB_ICONS[x]}
            </span>
            {d.tabs[x]}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

function LangSwitch({ lang, period, tab = "overview" }: { lang: AdminLang; period: string; tab?: string }) {
  return (
    <nav className="flex gap-1 rounded-full border border-[var(--line)] bg-[var(--card)] p-1" aria-label="Language">
      {ADMIN_LANGS.map((l) => (
        <a
          key={l}
          href={`/admin/lang?l=${l}&p=${period}&tab=${tab}`}
          hrefLang={l}
          title={ADMIN_DICT[l].langName}
          className={`rounded-full px-2.5 py-1.5 text-[12px] uppercase ${l === lang ? "bg-[var(--fg)] text-[var(--bg)]" : "text-[var(--text2)] hover:bg-[var(--hover)]"}`}
        >
          {l === "uk" ? "UA" : l}
        </a>
      ))}
    </nav>
  );
}

function ThemeSwitch({ d, theme, period, tab = "overview" }: { d: AdminDict; theme: AdminTheme; period: string; tab?: string }) {
  const items: [AdminTheme, string, string][] = [
    ["light", "☀", d.theme.light],
    ["dark", "☾", d.theme.dark],
  ];
  return (
    <nav className="flex gap-1 rounded-full border border-[var(--line)] bg-[var(--card)] p-1" aria-label="Theme">
      {items.map(([key, icon, label]) => (
        <a
          key={key}
          href={`/admin/theme?t=${key}&p=${period}&tab=${tab}`}
          title={label}
          aria-current={key === theme ? "true" : undefined}
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] ${key === theme ? "bg-[var(--fg)] text-[var(--bg)]" : "text-[var(--text2)] hover:bg-[var(--hover)]"}`}
        >
          <span aria-hidden>{icon}</span>
          <span className="hidden sm:inline">{label}</span>
        </a>
      ))}
    </nav>
  );
}

type Fmt = ReturnType<typeof formatters>;

/** "What one client costs": the funnel from spend to profit, plus cost per client by paid channel. */
function UnitEconomics({ d, report, f, ch }: { d: AdminDict; report: Report; f: Fmt; ch: (k: string) => string }) {
  const t = report.totals;
  const u = d.unit;
  const bookings = t.booked + t.manualBookings;
  const paidKeys = new Set<string>(CHANNELS.filter((c) => c.paid).map((c) => c.key));
  const paid = report.byChannel.filter((r) => r.spend > 0);
  const ads = report.byChannel.filter((r) => paidKeys.has(r.channel));
  const paidBookings = ads.reduce((a, r) => a + r.booked + r.manualBookings, 0);
  const adSpend = ads.reduce((a, r) => a + r.spend, 0);
  const freeBookings = bookings - paidBookings;
  const revPer = bookings > 0 ? t.revenue / bookings : 0;
  const cacV = bookings > 0 && t.spend > 0 ? t.spend / bookings : 0;
  const profit = t.revenue - t.spend;
  const cacRows = paid
    .map((r) => ({ channel: r.channel, b: r.booked + r.manualBookings, spend: r.spend }))
    .map((r) => ({ ...r, cac: r.b > 0 ? r.spend / r.b : Infinity }))
    .sort((a, b) => a.cac - b.cac);
  const maxCac = Math.max(1, ...cacRows.filter((r) => Number.isFinite(r.cac)).map((r) => r.cac));
  const funnel = [f.kr(t.spend), f.n(t.visits), f.n(t.bookingClicks), f.n(Math.round(bookings)), f.kr(t.revenue)];
  const small = "rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-3";

  return (
    <section className={`${card} mt-4`} style={{ background: "var(--hero)" }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[18px] font-semibold text-[var(--fg)]">{u.title}</h2>
          <p className="mt-1 max-w-[720px] text-[13px] text-[var(--muted)]">{u.text}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col justify-between rounded-[14px] border border-[#8e1b2f]/60 bg-[var(--card)] p-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--muted)]">{u.cac}</p>
          <p className="mt-2 text-[48px] font-semibold leading-none tabular-nums text-[var(--fg)]">{cacV ? f.kr(cacV) : "—"}</p>
          <p className="mt-2 text-[13px] text-[var(--muted)]">{t.spend > 0 ? u.cacHint(f.kr(t.spend), f.n(Math.round(bookings))) : u.noSpend}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className={small}>
              <p className="text-[11px] uppercase tracking-[0.05em] text-[var(--muted)]">{u.paidCac}</p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums text-[var(--fg)]">{f.per(adSpend, paidBookings)}</p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">{u.paidCacHint}</p>
            </div>
            <div className={small}>
              <p className="text-[11px] uppercase tracking-[0.05em] text-[var(--muted)]">{u.free}</p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums text-[var(--good)]">{f.n(Math.round(freeBookings))}</p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">{u.freeHint(f.n(Math.round(freeBookings)))}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Metric label={u.perVisit} value={f.per(t.spend, t.visits)} />
          <Metric label={u.perClick} value={f.per(t.spend, t.bookingClicks)} />
          <Metric label={u.clickToBook} value={f.pct(t.booked, t.bookingClicks)} />
          <Metric label={u.revPerClient} value={revPer ? f.kr(revPer) : "—"} />
          <Metric label={u.profitPerClient} value={revPer && cacV ? f.kr(revPer - cacV) : "—"} hint={u.profitHint} tone={revPer - cacV < 0 ? "bad" : "good"} />
          <Metric label={u.roi} value={t.spend > 0 ? f.pct(profit, t.spend) : "—"} hint={u.roiHint} tone={profit < 0 ? "bad" : "good"} />
          <div className="col-span-2 sm:col-span-3">
            <Metric label={u.profit} value={f.kr(profit)} tone={profit < 0 ? "bad" : "good"} />
          </div>
        </div>
      </div>

      {/* Funnel */}
      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {u.funnel.map((label, i) => (
          <li key={label} className={`${small} relative`}>
            <p className="text-[11px] uppercase tracking-[0.05em] text-[var(--muted)]">
              {i + 1}. {label}
            </p>
            <p className="mt-1 text-[18px] font-semibold tabular-nums text-[var(--fg)]">{funnel[i]}</p>
          </li>
        ))}
      </ol>

      {/* CAC per paid channel */}
      <div className="mt-5">
        <h3 className="text-[14px] font-semibold text-[var(--fg)]">{u.byChannel}</h3>
        <p className="mt-0.5 text-[12px] text-[var(--muted)]">{u.byChannelHint}</p>
        {cacRows.length === 0 ? (
          <p className="mt-3 text-[13px] text-[var(--muted)]">{u.noSpend}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {cacRows.map((r) => (
              <li key={r.channel} className="grid grid-cols-[140px_minmax(0,1fr)_110px] items-center gap-3 text-[13px] sm:grid-cols-[180px_minmax(0,1fr)_140px]">
                <span className="truncate font-medium">{ch(r.channel)}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-[var(--line)]" aria-hidden>
                  <span className="block h-full rounded-full bg-[#338ced]" style={{ width: Number.isFinite(r.cac) ? `${Math.max(3, Math.round((r.cac / maxCac) * 100))}%` : "100%", opacity: Number.isFinite(r.cac) ? 1 : 0.35 }} />
                </span>
                <span className="text-right tabular-nums">
                  <b className="font-semibold text-[var(--fg)]">{Number.isFinite(r.cac) ? f.kr(r.cac) : "—"}</b>
                  <span className="text-[var(--muted)]"> · {f.n(Math.round(r.b))}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Free (organic, AI, direct) vs paid ads: visits and completed bookings side by side. */
function FreePaid({ d, report, f }: { d: AdminDict; report: Report; f: Fmt }) {
  const paidKeys = new Set<string>(CHANNELS.filter((c) => c.paid).map((c) => c.key));
  const sum = (paid: boolean) =>
    report.byChannel
      .filter((r) => paidKeys.has(r.channel) === paid)
      .reduce((a, r) => ({ visits: a.visits + r.visits, bookings: a.bookings + r.booked + r.manualBookings, spend: a.spend + r.spend }), { visits: 0, bookings: 0, spend: 0 });
  const free = sum(false);
  const paid = sum(true);
  const all = free.bookings + paid.bookings;
  const u = d.freePaid;
  const box = (label: string, x: typeof free, color: string) => (
    <div className="rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-4">
      <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.05em] text-[var(--muted)]">
        <span className="inline-block size-2.5 rounded-full" style={{ background: color }} aria-hidden />
        {label}
      </p>
      <p className="mt-2 text-[28px] font-semibold leading-none tabular-nums text-[var(--fg)]">
        {f.n(Math.round(x.bookings))} <span className="text-[14px] font-normal text-[var(--muted)]">{u.bookings}</span>
      </p>
      <p className="mt-2 text-[13px] text-[var(--muted)]">
        {f.n(x.visits)} {u.visits} · {u.share(f.pct(x.bookings, all))}
        {color === "#338ced" && x.spend > 0 ? ` · ${f.kr(x.spend)}` : ""}
      </p>
    </div>
  );
  const freePct = all > 0 ? (free.bookings / all) * 100 : 0;
  return (
    <section className={`${card} mt-4`}>
      <h2 className="text-[18px] font-semibold text-[var(--fg)]">{u.title}</h2>
      <p className="mt-1 max-w-[820px] text-[13px] text-[var(--muted)]">{u.text}</p>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-[var(--line)]" aria-hidden>
        <span className="block h-full" style={{ width: `${freePct}%`, background: "#2f9e6b" }} />
        <span className="block h-full border-l-2 border-[var(--card)]" style={{ width: `${all > 0 ? 100 - freePct : 0}%`, background: "#338ced" }} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {box(u.free, free, "#2f9e6b")}
        {box(u.paid, paid, "#338ced")}
      </div>
      <div className="mt-4 border-t border-[var(--line)] pt-4">
        <p className="text-[12px] font-medium uppercase tracking-[0.05em] text-[var(--muted)]">{d.consent.title}</p>
        <p className="mt-0.5 text-[12px] text-[var(--muted)]">{d.consent.hint}</p>
        <ul className="mt-2 mb-4 grid gap-2 sm:grid-cols-3">
          {(["yes", "no", "none"] as const).map((k) => {
            const r = report.consent.find((x) => x.consent === k) ?? { visits: 0, booked: 0 };
            const allV = report.consent.reduce((acc, x) => acc + x.visits, 0);
            return (
              <li key={k} className="rounded-[10px] bg-[var(--field)] px-3 py-2">
                <p className="text-[15px] font-semibold tabular-nums text-[var(--fg)]">
                  {f.pct(r.visits, allV)} <span className="text-[13px] font-normal text-[var(--muted)]">{d.consent[k]}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--muted)]">{d.consent.line(f.n(r.visits), f.n(r.booked))}</p>
              </li>
            );
          })}
        </ul>
        <p className="text-[12px] font-medium uppercase tracking-[0.05em] text-[var(--muted)]">{d.match.title}</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-3">
          {(
            [
              [d.match.exact, report.matchQuality.exact, d.match.exactHint],
              [d.match.time, report.matchQuality.time, d.match.timeHint],
              [d.match.unknown, report.matchQuality.unknown, d.match.unknownHint],
            ] as const
          ).map(([label, value, hint]) => (
            <li key={label} className="rounded-[10px] bg-[var(--field)] px-3 py-2">
              <p className="text-[15px] font-semibold tabular-nums text-[var(--fg)]">
                {f.n(value)} <span className="text-[13px] font-normal text-[var(--muted)]">{label}</span>
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--muted)]">{hint}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Google Search Console + Business Profile snapshot (daily), cut to the selected period. */
function GoogleHistory({ d, f, from, to }: { d: AdminDict; f: Fmt; from: string; to: string }) {
  const h = d.history;
  const days = GOOGLE_HISTORY.days.filter((x) => x.day >= from && x.day < to);
  const sum = (k: keyof (typeof days)[number]) => days.reduce((a, x) => a + (Number(x[k]) || 0), 0);
  const stat = (label: string, value: number) => (
    <div className="rounded-[10px] bg-[var(--field)] px-3 py-2">
      <p className="text-[18px] font-semibold tabular-nums text-[var(--fg)]">{f.n(value)}</p>
      <p className="text-[11px] text-[var(--muted)]">{label}</p>
    </div>
  );
  return (
    <>
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold text-[var(--fg)]">{h.title}</h2>
        <p className="mt-1 max-w-[820px] text-[13px] text-[var(--muted)]">{h.text(fmtDate(GOOGLE_HISTORY.asOf))}</p>
      </section>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <BarChart label={h.gsc} color="#338ced" data={days.map((x) => ({ day: x.day, value: x.gscClicks }))} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            {stat(`${h.gsc.split(":")[0]} · ${h.total}`, sum("gscClicks"))}
            {stat(h.gscImpr, sum("gscImpressions"))}
          </div>
        </section>
        <section className={card}>
          <BarChart label={h.gbpWeb} color="#2f9e6b" data={days.filter((x) => x.gbpWebsite !== null).map((x) => ({ day: x.day, value: x.gbpWebsite ?? 0 }))} />
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {stat(`${h.gbpWeb.split(":")[0]} · ${h.total}`, sum("gbpWebsite"))}
            {stat(h.gbpDir, sum("gbpDirections"))}
            {stat(h.gbpCalls, sum("gbpCalls"))}
            {stat(h.gbpBook, sum("gbpBookings"))}
            {stat(h.gbpImpr, sum("gbpImpressions"))}
          </div>
        </section>
      </div>
    </>
  );
}

function Metric({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "good" | "bad" }) {
  const color = value === "—" || !tone ? "text-[var(--fg)]" : tone === "bad" ? "text-[var(--bad)]" : "text-[var(--good)]";
  return (
    <div className="h-full rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-3">
      <p className="text-[11px] uppercase tracking-[0.05em] text-[var(--muted)]">{label}</p>
      <p className={`mt-1 text-[22px] font-semibold tabular-nums ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-[11px] text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={`${card} p-4`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-[26px] font-semibold leading-none tabular-nums text-[var(--fg)]">{value}</p>
      {hint && <p className="mt-2 text-[12px] text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

function ShareBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-[var(--line)] sm:inline-block" aria-hidden>
        <span className="block h-full rounded-full bg-[#e76624]" style={{ width: `${Math.round((value / max) * 100)}%` }} />
      </span>
      <span className="w-10 text-right">{label}</span>
    </span>
  );
}

function SimpleTable({ title, hint, head, rows, empty }: { title: string; hint: string; head: string[]; rows: string[][]; empty: string }) {
  return (
    <section className={card}>
      <h2 className="text-[16px] font-semibold text-[var(--fg)]">{title}</h2>
      <p className="mt-1 text-[12px] text-[var(--muted)]">{hint}</p>
      <table className="mt-3 w-full border-collapse text-[13px]">
        <thead className="border-b border-[var(--line)]">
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
            <tr key={i} className="border-b border-[var(--line-soft)] last:border-0">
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
    <select className={input} name="channel" required aria-label="Channel" defaultValue="instagram_ads">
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
    <ul className="mt-4 divide-y divide-[var(--line-soft)] text-[13px]">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center gap-3 py-2">
          <div className="flex-1">
            <p>{r.text}</p>
            {r.note && <p className="text-[12px] text-[var(--muted)]">{r.note}</p>}
          </div>
          <span className="tabular-nums font-medium">{r.value}</span>
          <form action={action}>
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="p" value={period} />
            <input type="hidden" name="tab" value="spend" />
            <button className="cursor-pointer rounded-full px-2 text-[var(--faint)] hover:text-[var(--bad)]" aria-label={removeLabel} title={removeLabel} disabled={disabled}>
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
      <h2 className="text-[18px] font-semibold text-[var(--fg)]">{d.setup.title}</h2>
      <p className="mt-1 text-[13px] text-[var(--muted)]">{d.setup.text}</p>
      <ul className="mt-3 divide-y divide-[var(--line-soft)] text-[13px]">
        {Object.entries(ANALYTICS.bookingGroups).map(([sub, label]) => (
          <li key={sub} className="py-2">
            <p className="font-medium">
              {sub}.planway.com — {label}
            </p>
            <code className="mt-1 block break-all rounded-[8px] bg-[var(--field)] text-[var(--text2)] px-2 py-1 text-[12px]">{`${base}?m=${sub}`}</code>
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
    [d.utm.meta, "utm_source={{site_source_name}}&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}"],
    [d.utm.gads, d.utm.gadsText],
  ];
  return (
    <section className={`${card} mt-4`}>
      <h2 className="text-[18px] font-semibold text-[var(--fg)]">{d.utm.title}</h2>
      <p className="mt-1 text-[13px] text-[var(--muted)]">{d.utm.text}</p>
      <ul className="mt-3 divide-y divide-[var(--line-soft)] text-[13px]">
        {links.map(([what, url]) => (
          <li key={what} className="py-2">
            <p className="font-medium">{what}</p>
            <code className="mt-1 block break-all rounded-[8px] bg-[var(--field)] text-[var(--text2)] px-2 py-1 text-[12px]">{url}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Login({ error, d, lang, theme }: { error: boolean; d: AdminDict; lang: AdminLang; theme: AdminTheme }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-[360px]">
        <form action={login} className={card}>
          <p className="text-[12px] uppercase tracking-[0.08em] text-[var(--muted)]">{ANALYTICS.siteName}</p>
          <h1 className="mt-1 text-[22px] font-semibold text-[var(--fg)]">{d.login.title}</h1>
          <input className={`${input} mt-5 w-full`} type="password" name="password" placeholder={d.login.password} autoFocus required aria-label={d.login.password} />
          {error && <p className="mt-2 text-[13px] text-[var(--bad)]">{d.login.wrong}</p>}
          <button className={`${button} mt-4 w-full`}>{d.login.enter}</button>
        </form>
        <div className="mt-3 flex justify-center gap-2">
          <ThemeSwitch d={d} theme={theme} period="30d" />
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
        <h1 className="text-[20px] font-semibold text-[var(--fg)]">{title}</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">{children}</p>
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
