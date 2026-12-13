export const revalidate = 21600; // 6 h fallback (Hobby ISR-writes quota: never lower); instant updates come from the Sanity webhook (/api/revalidate)

import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "../globals.css";
import HeaderWithNav from "@/components/shared/header/HeaderWithNav";
import Footer from "@/components/shared/footer/Footer";
import BgToneSwitcher from "@/components/shared/preview/BgToneSwitcher";
import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import { getDefaultMetadata } from "@/utils/getDefaultMetadata";
import { OrganizationSchema } from "@/components/shared/OrganizationSchema";
import { WebPageSchema } from "@/components/shared/WebPageSchema";
import { notFound } from "next/navigation";
import { LangProvider } from "@/i18n/LangProvider";
import { HTML_LANG, LOCALES, hasLocale } from "@/i18n/config";
import { getMetadataFromSanity } from "@/utils/getMetadataFromSanity";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  preload: true,
  fallback: ["Arial", "sans-serif"],
});

const evolenta = localFont({
  src: "../../../public/fonts/evolenta-regular.ttf",
  variable: "--font-evolenta",
  display: "swap",
  preload: true,
  fallback: ["Arial", "sans-serif"],
});

export async function generateMetadata({ params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (lang === "en") return getMetadataFromSanity({ seo: null, path: "/en", lang: "en" });
  return getDefaultMetadata("/");
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/** Only /da (rewritten from "/") and /en exist. */
export const dynamicParams = false;

const GTM_ID = "GTM-5TTTZH5S";

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html
      lang={HTML_LANG[lang]}
      className={`${montserrat.variable} ${evolenta.variable} antialiased`}
    >
      <head>
        <OrganizationSchema />
        <GoogleTagManager gtmId={GTM_ID} />
        <Script
          id="cookieyes"
          type="text/javascript"
          src="https://cdn-cookieyes.com/client_data/5266dfce1791de0e19363075f42147be/script.js"
        />
      </head>
      <body className="flex min-h-dvh flex-col text-[14px] lg:text-[16px] font-light leading-[120%]">
        <LangProvider lang={lang}>
          <WebPageSchema />
          <HeaderWithNav />
          <main className="flex-1">{children}</main>
          <Footer />
          {process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? (
            <BgToneSwitcher />
          ) : null}
        </LangProvider>
      </body>
    </html>
  );
}
