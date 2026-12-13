import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, toAdminLang } from "@/lib/analytics/i18n";

/** /admin/lang?l=en&p=30d → remembers the dashboard language and goes back. */
export function GET(req: NextRequest) {
  const lang = toAdminLang(req.nextUrl.searchParams.get("l"));
  const p = req.nextUrl.searchParams.get("p");
  const back = new URL(p && /^[a-z0-9]{2,6}$/.test(p) ? `/admin?p=${p}` : "/admin", req.url);
  const res = NextResponse.redirect(back, 303);
  res.cookies.set(LANG_COOKIE, lang, { path: "/admin", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
