import type { Metadata } from "next";
import { cookies } from "next/headers";
import "../globals.css";
import { LANG_COOKIE, THEME_COOKIE, toAdminLang, toAdminTheme } from "@/lib/analytics/i18n";

/** Separate root layout: the stats dashboard has no site header/footer, tracking or consent banner. */
export const metadata: Metadata = {
  title: "Marketing · Boulevard",
  robots: { index: false, follow: false, nocache: true },
};

/** Day and night palettes. Every colour in the dashboard reads one of these variables. */
const THEMES = `
:root[data-theme="dark"]{color-scheme:dark;--bg:#0c0c0d;--side:#111113;--card:#151517;--field:#0f0f11;--active:#1f1f23;--hover:#222226;
--line-soft:#222226;--line:#2a2a2e;--line-strong:#3a3a40;--fg:#ffffff;--text:#e4e4e7;--text2:#d0d0d4;--muted:#9a9a9f;--faint:#6c6c72;
--warn-line:#6b5420;--warn-bg:#2a2213;--warn-fg:#f3dfa6;--bad:#ff6b6b;--good:#4cc38a;--hero:linear-gradient(135deg,#1a1a1e,#121214)}
:root[data-theme="light"]{color-scheme:light;--bg:#f5f5f6;--side:#ffffff;--card:#ffffff;--field:#f4f4f5;--active:#f1f1f3;--hover:#ececef;
--line-soft:#ededf0;--line:#e4e4e7;--line-strong:#d4d4d8;--fg:#18181b;--text:#27272a;--text2:#3f3f46;--muted:#6b6b73;--faint:#a1a1aa;
--warn-line:#ecd28f;--warn-bg:#fdf7e6;--warn-fg:#6b4f12;--bad:#d23b3b;--good:#1f8a57;--hero:linear-gradient(135deg,#ffffff,#f3f3f5)}
`;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const lang = toAdminLang(jar.get(LANG_COOKIE)?.value);
  const theme = toAdminTheme(jar.get(THEME_COOKIE)?.value);
  return (
    <html lang={lang} data-theme={theme}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: THEMES }} />
      </head>
      <body className="min-h-dvh bg-[var(--bg)] text-[14px] text-[var(--text)] antialiased" style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
