import Link from "next/link";
import { CHANNELS, channelLabel } from "@/lib/analytics/channels";
import { adminPassword, isAdmin } from "@/lib/analytics/auth";
import { databaseUrl } from "@/lib/analytics/db";
import { PERIODS, demoReport, loadReport, rangeFor, type Report } from "@/lib/analytics/report";
import BarChart from "./BarChart";
import { addResult, addSpend, deleteResult, deleteSpend, login, logout } from "./actions";

export const dynamic = "force-dynamic";

const nf = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 1 });
const kr = (v: number) => `${nf.format(Math.round(v))} kr`;
const pct = (a: number, b: number) => (b > 0 ? `${nf1.format((a / b) * 100)}%` : "—");
const per = (spend: number, count: number) => (spend > 0 && count > 0 ? kr(spend / count) : "—");

const KIND_LABELS: Record<string, string> = {
  instagram: "Instagram",
  course: "Курс воскової депіляції (learnwax.eu)",
  gift: "Оплата подарункового сертифіката",
  email: "Email",
  phone: "Телефон",
  maps: "Маршрут на карті",
};

/** "/voksbehandling-horsens" → "Voksbehandling"; labels from booking groups stay as they are. */
function serviceLabel(s: string) {
  if (!s.startsWith("/")) return s;
  const base = s.replace(/^\/(en\/)?/, "").replace(/-horsens$/, "").replace(/-/g, " ");
  return base.charAt(0).toUpperCase() + base.slice(1) + (s.startsWith("/en/") ? " (EN)" : "");
}

const card = "rounded-[16px] border border-[#e3e3df] bg-white p-5";
const th = "px-3 py-2 text-left text-[11px] font-medium uppercase tracking-[0.05em] text-[#666]";
const td = "px-3 py-2 align-top tabular-nums";
const input = "h-10 rounded-[10px] border border-[#d6d6d1] bg-white px-3 text-[14px] outline-none focus:border-[#1d1a18]";
const button = "h-10 cursor-pointer rounded-full bg-[#1d1a18] px-5 text-[13px] text-white hover:bg-black";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const p = typeof sp.p === "string" ? sp.p : undefined;
  const hasDb = !!databaseUrl();
  const hasPassword = !!adminPassword();

  // Before a database is connected the page shows demo numbers only (nothing private), so it can be previewed.
  if (hasDb) {
    if (!hasPassword) return <Notice title="Додайте пароль">У Vercel → Settings → Environment Variables додайте змінну ADMIN_PASSWORD і зробіть Redeploy.</Notice>;
    if (!(await isAdmin())) return <Login error={sp.error === "1"} />;
  }

  const range = rangeFor(p);
  let report: Report;
  let loadError: string | null = null;
  try {
    report = hasDb ? await loadReport(range) : demoReport(range);
  } catch (e) {
    console.error("[stats] report failed", e);
    loadError = "Не вдалося прочитати базу даних. Перевірте підключення в Vercel → Storage.";
    report = demoReport(range);
  }
  const demo = !hasDb || !!loadError;
  const t = report.totals;
  const monthNow = new Date().toISOString().slice(0, 7);

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] uppercase tracking-[0.08em] text-[#666]">Boulevard Beauty Salon</p>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight">Трафік і записи</h1>
          <p className="mt-1 text-[13px] text-[#666]">
            {fmtDate(report.range.from)} – {fmtDate(addDays(report.range.to, -1))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex flex-wrap gap-1 rounded-[20px] sm:rounded-full border border-[#e3e3df] bg-white p-1">
            {PERIODS.map((x) => (
              <Link
                key={x.key}
                href={`/admin?p=${x.key}`}
                className={`rounded-full px-3 py-1.5 text-[13px] ${x.key === report.range.key ? "bg-[#1d1a18] text-white" : "text-[#1d1a18] hover:bg-[#f0f0ec]"}`}
              >
                {x.label}
              </Link>
            ))}
          </nav>
          {hasDb && (
            <form action={logout}>
              <button className="h-9 cursor-pointer rounded-full border border-[#d6d6d1] bg-white px-4 text-[13px] hover:bg-[#f0f0ec]">Вийти</button>
            </form>
          )}
        </div>
      </header>

      {demo && (
        <div className="mb-6 rounded-[14px] border border-[#f2c66d] bg-[#fff6df] px-4 py-3 text-[13px] leading-relaxed">
          <b>Демо-дані.</b> {loadError ?? "База даних ще не підключена, тому цифри нижче вигадані — лише щоб показати, як виглядатиме звіт."}{" "}
          Після підключення (Vercel → Storage → Neon → Connect to project) сторінка попросить пароль і почне показувати реальні візити й кліки.
        </div>
      )}

      {/* KPIs */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Kpi label="Візити" value={nf.format(t.visits)} hint={`${nf1.format(t.visits ? t.pages / t.visits : 0)} стор. за візит`} />
        <Kpi label="Кліки «Записатись»" value={nf.format(t.bookingClicks)} hint="перехід у Planway" />
        <Kpi label="Конверсія в клік" value={pct(t.bookingClicks, t.visits)} hint="кліки / візити" />
        <Kpi label="Витрати" value={kr(t.spend)} hint="реклама + просування" />
        <Kpi label="Ціна кліку на запис" value={per(t.spend, t.bookingClicks)} hint="витрати / кліки" />
        <Kpi
          label="Ціна клієнта"
          value={per(t.spend, t.bookings)}
          hint={t.bookings ? `${nf1.format(t.bookings)} записів${t.revenue ? ` · дохід ${kr(t.revenue)}` : ""}` : "внесіть фактичні записи нижче"}
        />
      </section>

      {/* Daily */}
      <section className={`${card} mt-4 grid gap-6 md:grid-cols-2`}>
        <BarChart label="Візити по днях" color="#257de0" data={report.daily.map((d) => ({ day: d.day, value: d.visits }))} />
        <BarChart label="Кліки «Записатись» по днях" color="#f47230" data={report.daily.map((d) => ({ day: d.day, value: d.clicks }))} />
      </section>

      {/* Channels */}
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold">Звідки приходять клієнти</h2>
        <p className="mt-1 text-[13px] text-[#666]">
          Канал визначається за UTM-мітками, рекламними click-id (gclid, fbclid…) і сайтом, з якого прийшла людина. Витрати й записи за місяць
          розподіляються пропорційно днями обраного періоду.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-[14px]">
            <thead className="border-b border-[#e3e3df]">
              <tr>
                <th className={th}>Канал</th>
                <th className={`${th} text-right`}>Візити</th>
                <th className={`${th} text-right`}>Кліки «Записатись»</th>
                <th className={`${th} text-right`}>Конверсія</th>
                <th className={`${th} text-right`}>Витрати</th>
                <th className={`${th} text-right`}>Ціна кліку</th>
                <th className={`${th} text-right`}>Записи (факт)</th>
                <th className={`${th} text-right`}>Ціна клієнта</th>
                <th className={`${th} text-right`}>Дохід</th>
              </tr>
            </thead>
            <tbody>
              {report.byChannel.length === 0 && (
                <tr>
                  <td className={td} colSpan={9}>
                    Ще немає даних за цей період.
                  </td>
                </tr>
              )}
              {report.byChannel.map((r) => (
                <tr key={r.channel} className="border-b border-[#f0f0ec] last:border-0">
                  <td className={`${td} font-medium`}>{channelLabel(r.channel)}</td>
                  <td className={`${td} text-right`}>{nf.format(r.visits)}</td>
                  <td className={`${td} text-right`}>
                    <ShareBar value={r.bookingClicks} max={Math.max(...report.byChannel.map((x) => x.bookingClicks), 1)} />
                  </td>
                  <td className={`${td} text-right`}>{pct(r.bookingClicks, r.visits)}</td>
                  <td className={`${td} text-right`}>{r.spend ? kr(r.spend) : "—"}</td>
                  <td className={`${td} text-right`}>{per(r.spend, r.bookingClicks)}</td>
                  <td className={`${td} text-right`}>{r.bookings ? nf1.format(r.bookings) : "—"}</td>
                  <td className={`${td} text-right font-medium`}>{per(r.spend, r.bookings)}</td>
                  <td className={`${td} text-right`}>{r.revenue ? kr(r.revenue) : "—"}</td>
                </tr>
              ))}
            </tbody>
            {report.byChannel.length > 0 && (
              <tfoot className="border-t border-[#e3e3df] font-semibold">
                <tr>
                  <td className={td}>Разом</td>
                  <td className={`${td} text-right`}>{nf.format(t.visits)}</td>
                  <td className={`${td} text-right`}>{nf.format(t.bookingClicks)}</td>
                  <td className={`${td} text-right`}>{pct(t.bookingClicks, t.visits)}</td>
                  <td className={`${td} text-right`}>{t.spend ? kr(t.spend) : "—"}</td>
                  <td className={`${td} text-right`}>{per(t.spend, t.bookingClicks)}</td>
                  <td className={`${td} text-right`}>{t.bookings ? nf1.format(t.bookings) : "—"}</td>
                  <td className={`${td} text-right`}>{per(t.spend, t.bookings)}</td>
                  <td className={`${td} text-right`}>{t.revenue ? kr(t.revenue) : "—"}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      {/* Services */}
      <section className={`${card} mt-4`}>
        <h2 className="text-[18px] font-semibold">Кліки «Записатись» по послугах</h2>
        <p className="mt-1 text-[13px] text-[#666]">
          Послуга — це сторінка послуги, з якої клікнули, або блок послуги на /services. Кліки з головної та блогу групуються за майстром у Planway.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead className="border-b border-[#e3e3df]">
              <tr>
                <th className={th}>Послуга</th>
                <th className={`${th} text-right`}>Кліки</th>
                <th className={th}>Звідки ці люди</th>
              </tr>
            </thead>
            <tbody>
              {report.byService.length === 0 && (
                <tr>
                  <td className={td} colSpan={3}>
                    Ще немає кліків за цей період.
                  </td>
                </tr>
              )}
              {report.byService.map((s) => (
                <tr key={s.service} className="border-b border-[#f0f0ec] last:border-0">
                  <td className={`${td} font-medium`}>{serviceLabel(s.service)}</td>
                  <td className={`${td} text-right`}>
                    <ShareBar value={s.clicks} max={Math.max(...report.byService.map((x) => x.clicks), 1)} />
                  </td>
                  <td className={`${td} text-[13px] text-[#555]`}>
                    {s.channels
                      .slice(0, 3)
                      .map((c) => `${channelLabel(c.channel)} ${c.clicks}`)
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
          title="Сторінки входу"
          hint="Перша сторінка візиту і скільки з цих візитів клікнули «Записатись»."
          head={["Сторінка", "Візити", "З кліком"]}
          rows={report.landings.map((r) => [r.page, nf.format(r.visits), `${nf.format(r.clicks)} (${pct(r.clicks, r.visits)})`])}
        />
        <SimpleTable
          title="Де клікають «Записатись»"
          hint="Сторінка, на якій натиснули кнопку."
          head={["Сторінка", "Кліки"]}
          rows={report.clickPages.map((r) => [r.page, nf.format(r.clicks)])}
        />
        <SimpleTable
          title="Кампанії (UTM)"
          hint="Посилання з мітками utm_source / utm_medium / utm_campaign."
          head={["Джерело / тип / кампанія", "Візити", "З кліком"]}
          rows={report.campaigns.map((r) => [[r.source, r.medium, r.campaign].filter(Boolean).join(" / "), nf.format(r.visits), nf.format(r.clicks)])}
        />
        <SimpleTable
          title="Інші кліки"
          hint="Інші цінні дії на сайті."
          head={["Дія", "Кліки"]}
          rows={[
            ...report.otherClicks.map((r) => [KIND_LABELS[r.kind] ?? r.kind, nf.format(r.clicks)]),
            ...report.devices.map((d) => [`Пристрій: ${d.device === "mobile" ? "телефон" : d.device === "tablet" ? "планшет" : "компʼютер"} (візити)`, nf.format(d.visits)]),
          ]}
        />
      </div>

      {/* Inputs */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="text-[18px] font-semibold">Витрати на рекламу і просування</h2>
          <p className="mt-1 text-[13px] text-[#666]">
            Внесіть суму за місяць по каналу: бюджет реклами, оплату SEO (канал «Google пошук»), ведення Instagram тощо.
          </p>
          <form action={addSpend} className="mt-4 grid grid-cols-2 gap-2">
            <input type="hidden" name="p" value={report.range.key} />
            <input className={input} type="month" name="month" defaultValue={monthNow} required aria-label="Місяць" />
            <ChannelSelect />
            <input className={input} name="amount" inputMode="decimal" placeholder="Сума, kr" required aria-label="Сума" />
            <input className={input} name="campaign" placeholder="Кампанія (необовʼязково)" aria-label="Кампанія" />
            <input className={`${input} col-span-2`} name="note" placeholder="Нотатка" aria-label="Нотатка" />
            <button className={`${button} col-span-2`} disabled={demo}>
              Додати витрати
            </button>
          </form>
          <EntryList
            rows={report.spend.map((r) => ({
              id: r.id,
              text: `${r.month} · ${channelLabel(r.channel)}${r.campaign ? ` · ${r.campaign}` : ""}`,
              value: kr(r.amount),
              note: r.note,
            }))}
            action={deleteSpend}
            period={report.range.key}
            disabled={demo}
          />
        </section>

        <section className={card}>
          <h2 className="text-[18px] font-semibold">Фактичні записи (з Planway)</h2>
          <p className="mt-1 text-[13px] text-[#666]">
            Клік — це ще не запис. Раз на місяць внесіть, скільки клієнтів реально записалося з кожного каналу (з Planway або спитавши клієнта), і
            дохід — тоді дашборд порахує точну ціну клієнта і окупність.
          </p>
          <form action={addResult} className="mt-4 grid grid-cols-2 gap-2">
            <input type="hidden" name="p" value={report.range.key} />
            <input className={input} type="month" name="month" defaultValue={monthNow} required aria-label="Місяць" />
            <ChannelSelect />
            <input className={input} name="bookings" inputMode="numeric" placeholder="Кількість записів" required aria-label="Записи" />
            <input className={input} name="revenue" inputMode="decimal" placeholder="Дохід, kr (необовʼязково)" aria-label="Дохід" />
            <input className={`${input} col-span-2`} name="note" placeholder="Нотатка" aria-label="Нотатка" />
            <button className={`${button} col-span-2`} disabled={demo}>
              Додати записи
            </button>
          </form>
          <EntryList
            rows={report.results.map((r) => ({
              id: r.id,
              text: `${r.month} · ${channelLabel(r.channel)}`,
              value: `${nf.format(r.bookings)} зап.${r.revenue ? ` · ${kr(r.revenue)}` : ""}`,
              note: r.note,
            }))}
            action={deleteResult}
            period={report.range.key}
            disabled={demo}
          />
        </section>
      </div>

      <UtmHelp />
    </div>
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

function ShareBar({ value, max }: { value: number; max: number }) {
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-[#f0f0ec] sm:inline-block" aria-hidden>
        <span className="block h-full rounded-full bg-[#f47230]" style={{ width: `${Math.round((value / max) * 100)}%` }} />
      </span>
      <span className="w-10 text-right">{nf.format(value)}</span>
    </span>
  );
}

function SimpleTable({ title, hint, head, rows }: { title: string; hint: string; head: string[]; rows: string[][] }) {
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
                Ще немає даних.
              </td>
            </tr>
          )}
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-[#f0f0ec] last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`${td} ${j ? "text-right whitespace-nowrap" : "break-all"}`}>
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

function ChannelSelect() {
  return (
    <select className={input} name="channel" required aria-label="Канал" defaultValue="meta_ads">
      {CHANNELS.map((c) => (
        <option key={c.key} value={c.key}>
          {c.label}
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
}: {
  rows: { id: number; text: string; value: string; note: string | null }[];
  action: (fd: FormData) => Promise<void>;
  period: string;
  disabled: boolean;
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
            <button className="cursor-pointer rounded-full px-2 text-[#999] hover:text-[#c0392b]" aria-label="Видалити" disabled={disabled}>
              ×
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}

function UtmHelp() {
  const site = "https://www.boulevardsalon.dk/";
  const links: [string, string][] = [
    ["Google Business Profile (салон), поле «Сайт»", `${site}?utm_source=google&utm_medium=organic&utm_campaign=gbp`],
    ["Google Business Profile (воскова депіляція / курси)", `${site}voksbehandling-horsens?utm_source=google&utm_medium=organic&utm_campaign=gbp_wax`],
    ["Instagram салону, посилання в біо", `${site}?utm_source=instagram&utm_medium=social&utm_campaign=bio_salon`],
    ["Instagram bodycareroom, посилання в біо", `${site}voksbehandling-horsens?utm_source=instagram&utm_medium=social&utm_campaign=bio_bodycare`],
    ["Реклама Meta (Facebook/Instagram), URL parameters", "utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}"],
    ["Google Ads", "Увімкнути auto-tagging (gclid) — дашборд розпізнає сам"],
  ];
  return (
    <section className={`${card} mt-4`}>
      <h2 className="text-[18px] font-semibold">Посилання з мітками</h2>
      <p className="mt-1 text-[13px] text-[#666]">
        Щоб дашборд точно розрізняв джерела, ставте ці посилання там, де людина переходить на сайт. AI-чати (ChatGPT, Perplexity, Gemini) і Google
        пошук розпізнаються автоматично.
      </p>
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

function Login({ error }: { error: boolean }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <form action={login} className={`${card} w-full max-w-[360px]`}>
        <p className="text-[12px] uppercase tracking-[0.08em] text-[#666]">Boulevard Beauty Salon</p>
        <h1 className="mt-1 text-[22px] font-semibold">Статистика</h1>
        <input className={`${input} mt-5 w-full`} type="password" name="password" placeholder="Пароль" autoFocus required aria-label="Пароль" />
        {error && <p className="mt-2 text-[13px] text-[#c0392b]">Невірний пароль</p>}
        <button className={`${button} mt-4 w-full`}>Увійти</button>
      </form>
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

function addDays(d: string, n: number) {
  return new Date(new Date(`${d}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
}
function fmtDate(d: string) {
  return `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
}
