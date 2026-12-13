import type { Metadata } from "next";
import "../globals.css";

/** Separate root layout: the stats dashboard has no site header/footer, tracking or consent banner. */
export const metadata: Metadata = {
  title: "Статистика · Boulevard",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-dvh bg-[#f4f4f2] text-[14px] text-[#1d1a18] antialiased" style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
