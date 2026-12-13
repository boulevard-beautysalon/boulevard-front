import LegalPageView, { legalMetadata } from "@/components/legalPage/LegalPageView";
import { toLocale } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/cookiepolitik">) {
  return legalMetadata("cookies", toLocale((await params).lang));
}

export default async function Page({ params }: PageProps<"/[lang]/cookiepolitik">) {
  return <LegalPageView pageKey="cookies" lang={toLocale((await params).lang)} />;
}
