import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/shared/container/Container";
import { localizePath, toLocale } from "@/i18n/config";
import { INSTAGRAM_URL } from "@/constants/constants";
import BookingCompleted from "./BookingCompleted";

/**
 * Thank-you page after an online booking. Each Planway account sends clients here
 * (Planway → Indstillinger → Online booking → "Ekstern bekræftelsesside":
 * https://www.boulevardsalon.dk/tak?m=<planway sub-domain>). BookingCompleted sends
 * the GA4 event "booking_completed" with that account; GA4 keeps the visitor's
 * original source (Google, profile, ChatGPT...). The site's own Tracker records the
 * same booking for /admin with the channel it came from. Not indexed.
 */
export const metadata: Metadata = {
  title: "Tak for din booking | Boulevard Beauty Salon",
  robots: { index: false, follow: false },
};

const TEXT = {
  da: {
    title: "Tak for din booking",
    text: "Din tid er booket. Du får en bekræftelse fra bookingsystemet på e-mail eller sms. Vi glæder os til at se dig i salonen på Kongensgade 19 i Horsens.",
    home: "Til forsiden",
    services: "Se alle behandlinger",
    insta: "Følg os på Instagram",
  },
  en: {
    title: "Thank you for your booking",
    text: "Your appointment is booked. You will get a confirmation from the booking system by email or text. We look forward to seeing you at the salon, Kongensgade 19, Horsens.",
    home: "Back to the home page",
    services: "See all treatments",
    insta: "Follow us on Instagram",
  },
};

export default async function ThankYouPage({ params }: PageProps<"/[lang]/tak">) {
  const lang = toLocale((await params).lang);
  const t = TEXT[lang];
  const link = "inline-flex h-12 items-center justify-center rounded-full border px-6 text-[12px] uppercase tracking-[0.06em] transition-colors";
  return (
    <section className="bg-greige text-black">
      <BookingCompleted />
      <Container className="pt-[140px] pb-20 lg:pt-[180px] lg:pb-28">
        <h1 className="mb-6 font-evolenta text-[36px] uppercase leading-[120%] lg:text-[56px]">{t.title}</h1>
        <p className="max-w-[640px] text-[16px] leading-[150%] lg:text-[18px]">{t.text}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={localizePath("/", lang)} className={`${link} border-[#1d1a18] bg-[#1d1a18] text-white xl:hover:bg-black`}>
            {t.home}
          </Link>
          <Link href={localizePath("/services", lang)} className={`${link} border-[#1d1a18]/30 bg-white/70 xl:hover:bg-white`}>
            {t.services}
          </Link>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={`${link} border-[#1d1a18]/30 bg-white/70 xl:hover:bg-white`}>
            {t.insta}
          </a>
        </div>
      </Container>
    </section>
  );
}
