import { NextResponse, type NextRequest } from "next/server";
import { databaseUrl, ensureSchema, sql } from "@/lib/analytics/db";
import { BOT_UA, browserOf, classifyChannel, deviceOf } from "@/lib/analytics/channels";

/**
 * Beacon endpoint for the stats dashboard (short path so ad blockers leave it alone).
 * Body: { t: "visit" | "page" | "click", id, ... } sent by components/shared/analytics/Tracker.
 * Always answers 204 so tracking can never break the site.
 */
export const dynamic = "force-dynamic";

const KINDS = new Set(["booking", "booked", "course", "gift", "instagram", "email", "phone", "maps"]);
const s = (v: unknown, max = 300): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

const consentOf = (v: unknown) => (v === "yes" || v === "no" || v === "none" ? v : null);
const done = () => new NextResponse(null, { status: 204 });

export async function POST(req: NextRequest) {
  if (!databaseUrl()) return done();
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT_UA.test(ua)) return done();
  // Only our own pages may report (sendBeacon sends Origin on POST).
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.nextUrl.host) return done();

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return done();
  }
  const id = s(body.id, 40);
  if (!id || !/^[a-z0-9]{8,40}$/i.test(id)) return done();

  try {
    await ensureSchema();
    const db = sql();
    if (body.t === "visit") {
      const v = {
        referrer: s(body.ref, 500),
        utm_source: s(body.us, 120),
        utm_medium: s(body.um, 120),
        utm_campaign: s(body.uc, 200),
        utm_content: s(body.uco, 200),
        utm_term: s(body.ut, 200),
        click: s(body.ck, 20),
      };
      const channel = classifyChannel({ ...v, ua });
      await db`
        insert into bv_visits (id, landing, lang, referrer, click, utm_source, utm_medium, utm_campaign,
          utm_content, utm_term, channel, device, browser, consent, country)
        values (${id}, ${s(body.p, 300)}, ${s(body.l, 5)}, ${v.referrer}, ${v.click}, ${v.utm_source},
          ${v.utm_medium}, ${v.utm_campaign}, ${v.utm_content}, ${v.utm_term}, ${channel}, ${deviceOf(ua)}, ${browserOf(ua)}, ${consentOf(body.cs)},
          ${req.headers.get("x-vercel-ip-country")})
        on conflict (id) do nothing`;
    } else if (body.t === "consent") {
      await db`update bv_visits set consent = ${consentOf(body.cs)} where id = ${id}`;
    } else if (body.t === "page") {
      await db`update bv_visits set pages = pages + 1, last_at = now() where id = ${id}`;
    } else if (body.t === "click") {
      const kind = s(body.k, 20);
      if (!kind || !KINDS.has(kind)) return done();
      if (kind === "booked") {
        await recordBooked(db, id, s(body.sv, 120), s(body.h, 60) ?? "", s(body.p, 300));
        return done();
      }
      await db`
        insert into bv_events (visit_id, kind, service, target, page, channel, utm_campaign)
        select ${id}, ${kind}, ${s(body.sv, 120)}, ${s(body.h, 300)}, ${s(body.p, 300)},
          coalesce(v.channel, 'unknown'), v.utm_campaign
        from (select 1) x left join bv_visits v on v.id = ${id}`;
    }
  } catch (e) {
    console.error("[stats] beacon failed", e);
  }
  return done();
}

/** Window in which a completed booking is matched to an earlier "Book" click by time. */
const MATCH_WINDOW = "2 hours";

/**
 * A completed booking (/tak). Three cases, stored in bv_events.match:
 * - "exact": the thank-you page found the visit id (same browser, tab still open or
 *   statistics allowed), so the source is known for sure;
 * - "time": no visit id, so it takes the latest unmatched "Book" click for the same
 *   Planway account in the last 2 hours and its source (a well-founded estimate);
 * - "unknown": no such click.
 * Nothing about the person is used: no IP, no fingerprint, only the click's time and account.
 */
async function recordBooked(db: ReturnType<typeof sql>, id: string, service: string | null, group: string, page: string | null) {
  const safeGroup = /^[a-z0-9-]{1,40}$/.test(group) ? group : "";
  const target = safeGroup ? `${safeGroup}.planway.com%` : "%planway.com%";
  const visit = await db`select channel, utm_campaign from bv_visits where id = ${id}`;
  if (visit.length) {
    await db`
      insert into bv_events (visit_id, kind, service, target, page, channel, utm_campaign, match, matched_event)
      values (${id}, 'booked', ${service}, ${group}, ${page}, ${visit[0].channel}, ${visit[0].utm_campaign}, 'exact',
        (select max(e.id) from bv_events e where e.kind = 'booking' and e.visit_id = ${id}))`;
    return;
  }
  const click = await db`
    select e.id, e.visit_id, e.channel, e.utm_campaign, e.service from bv_events e
    where e.kind = 'booking' and e.at > now() - ${MATCH_WINDOW}::interval and e.target like ${target}
      and not exists (select 1 from bv_events b where b.kind = 'booked' and b.matched_event = e.id)
    order by e.at desc limit 1`;
  if (click.length) {
    const c = click[0];
    await db`
      insert into bv_events (visit_id, kind, service, target, page, channel, utm_campaign, match, matched_event)
      values (${c.visit_id}, 'booked', ${c.service ?? service}, ${group}, ${page}, ${c.channel}, ${c.utm_campaign}, 'time', ${c.id})`;
    return;
  }
  await db`
    insert into bv_events (visit_id, kind, service, target, page, channel, match)
    values (${id}, 'booked', ${service}, ${group}, ${page}, 'unknown', 'unknown')`;
}
