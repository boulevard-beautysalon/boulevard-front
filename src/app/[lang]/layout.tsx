export const revalidate = 21600; // 6 h fallback (Hobby ISR-writes quota: never lower); instant updates come from the Sanity webhook (/api/revalidate)

import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "../globals.css";
import HeaderWithNav from "@/components/shared/header/HeaderWithNav";
import Footer from "@/components/shared/footer/Footer";
import ConsentManager from "@/components/shared/consent/ConsentManager";
import PwaRegister from "@/components/shared/pwa/PwaRegister";
import Tracker from "@/components/shared/analytics/Tracker";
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
  src: "../../../public/fonts/evolenta-regular.woff2",
  variable: "--font-evolenta",
  display: "swap",
  preload: true,
  fallback: ["Arial", "sans-serif"],
});

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const base =
    lang === "en"
      ? await getMetadataFromSanity({ seo: null, path: "/en", lang: "en" })
      : await getDefaultMetadata("/");
  return {
    ...base,
    applicationName: "Boulevard Beauty Salon",
    appleWebApp: { capable: true, title: "Boulevard", statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#1d1a18",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Only /da (rewritten from "/") and /en exist: the layout calls notFound() for any
// other value. Do NOT set `dynamicParams = false` here: it is inherited by child
// routes and made every service page that was not prerendered return 404.

const GTM_ID = "GTM-5TTTZH5S";
// GA4 property "Boulevard Salon" (web stream boulevardsalon.dk)
const GA_ID = "G-HCHZWFL3DQ";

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
      </head>
      <body className="flex min-h-dvh flex-col text-[14px] lg:text-[16px] font-light leading-[120%]">
        <LangProvider lang={lang}>
          <WebPageSchema />
          <HeaderWithNav />
          <main className="flex-1">{children}</main>
          <Footer />
          <ConsentManager gtmId={GTM_ID} gaId={GA_ID} />
          <PwaRegister />
          <Tracker />
        </LangProvider>
      </body>
    </html>
  );
}
