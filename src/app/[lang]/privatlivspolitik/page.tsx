import LegalPageView, { legalMetadata } from "@/components/legalPage/LegalPageView";
import { toLocale } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/privatlivspolitik">) {
  return legalMetadata("privacy", toLocale((await params).lang));
}

export default async function Page({ params }: PageProps<"/[lang]/privatlivspolitik">) {
  return <LegalPageView pageKey="privacy" lang={toLocale((await params).lang)} />;
}
