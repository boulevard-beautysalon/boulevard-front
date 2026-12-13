import { NextResponse, type NextRequest } from "next/server";
import { THEME_COOKIE, toAdminTheme } from "@/lib/analytics/i18n";

/** /admin/theme?t=light&tab=overview&p=30d → remembers day/night theme and goes back. */
export function GET(req: NextRequest) {
  const theme = toAdminTheme(req.nextUrl.searchParams.get("t"));
  const p = req.nextUrl.searchParams.get("p");
  const tab = req.nextUrl.searchParams.get("tab");
  const q = new URLSearchParams();
  if (tab && /^[a-z]{3,12}$/.test(tab)) q.set("tab", tab);
  if (p && /^[a-z0-9]{2,6}$/.test(p)) q.set("p", p);
  const res = NextResponse.redirect(new URL(q.size ? `/admin?${q}` : "/admin", req.url), 303);
  res.cookies.set(THEME_COOKIE, theme, { path: "/admin", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
