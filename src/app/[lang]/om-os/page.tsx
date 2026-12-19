import LegalPageView, { legalMetadata } from "@/components/legalPage/LegalPageView";
import { JsonLd } from "@/components/shared/JsonLd";
import { toLocale, localizePath } from "@/i18n/config";
import { SCHEMA_IDS, SITE_URL } from "@/lib/siteUrl";

// "Om os" / "About us": the entity page that search engines and AI assistants
// read to learn who the salon is. The text is edited in Sanity (legalPage,
// key "about"); the AboutPage schema ties it to the salon's LocalBusiness node.
export async function generateMetadata({ params }: PageProps<"/[lang]/om-os">) {
  return legalMetadata("about", toLocale((await params).lang));
}

export default async function Page({ params }: PageProps<"/[lang]/om-os">) {
  const lang = toLocale((await params).lang);
  const url = `${SITE_URL}${localizePath("/om-os", lang)}`;

  return (
    <>
      <JsonLd
        id="about-page-schema"
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${url}#webpage`,
          url,
          inLanguage: lang === "en" ? "en" : "da-DK",
          isPartOf: { "@id": SCHEMA_IDS.website },
          about: { "@id": SCHEMA_IDS.localBusiness },
          mainEntity: { "@id": SCHEMA_IDS.localBusiness },
        }}
      />
      <LegalPageView pageKey="about" lang={lang} />
    </>
  );
}
