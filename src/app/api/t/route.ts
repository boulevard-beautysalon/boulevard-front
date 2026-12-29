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
          utm_content, utm_term, channel, device, browser, country)
        values (${id}, ${s(body.p, 300)}, ${s(body.l, 5)}, ${v.referrer}, ${v.click}, ${v.utm_source},
          ${v.utm_medium}, ${v.utm_campaign}, ${v.utm_content}, ${v.utm_term}, ${channel}, ${deviceOf(ua)}, ${browserOf(ua)},
          ${req.headers.get("x-vercel-ip-country")})
        on conflict (id) do nothing`;
    } else if (body.t === "page") {
      await db`update bv_visits set pages = pages + 1, last_at = now() where id = ${id}`;
    } else if (body.t === "click") {
      const kind = s(body.k, 20);
      if (!kind || !KINDS.has(kind)) return done();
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
