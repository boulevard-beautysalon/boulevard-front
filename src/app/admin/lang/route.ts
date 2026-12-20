import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, toAdminLang } from "@/lib/analytics/i18n";

/** /admin/lang?l=en&p=30d → remembers the dashboard language and goes back. */
export function GET(req: NextRequest) {
  const lang = toAdminLang(req.nextUrl.searchParams.get("l"));
  const p = req.nextUrl.searchParams.get("p");
  const tab = req.nextUrl.searchParams.get("tab");
  const q = new URLSearchParams();
  if (tab && /^[a-z]{3,12}$/.test(tab)) q.set("tab", tab);
  if (p && /^[a-z0-9]{2,6}$/.test(p)) q.set("p", p);
  const back = new URL(q.size ? `/admin?${q}` : "/admin", req.url);
  const res = NextResponse.redirect(back, 303);
  res.cookies.set(LANG_COOKIE, lang, { path: "/admin", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
