import LegalPageView, { legalMetadata } from "@/components/legalPage/LegalPageView";
import { toLocale } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/handelsbetingelser">) {
  return legalMetadata("terms", toLocale((await params).lang));
}

export default async function Page({ params }: PageProps<"/[lang]/handelsbetingelser">) {
  return <LegalPageView pageKey="terms" lang={toLocale((await params).lang)} />;
}
