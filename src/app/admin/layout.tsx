import type { Metadata } from "next";
import { cookies } from "next/headers";
import "../globals.css";
import { LANG_COOKIE, toAdminLang } from "@/lib/analytics/i18n";

/** Separate root layout: the stats dashboard has no site header/footer, tracking or consent banner. */
export const metadata: Metadata = {
  title: "Marketing · Boulevard",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const lang = toAdminLang((await cookies()).get(LANG_COOKIE)?.value);
  return (
    <html lang={lang}>
      <body className="min-h-dvh bg-[#0c0c0d] text-[14px] text-[#e4e4e7] antialiased [color-scheme:dark]" style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
