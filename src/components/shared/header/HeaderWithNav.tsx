import Header from "./Header";
import { SERVICE_PAGES_NAV_QUERY } from "@/lib/queries";
import type { ServicePageLink } from "@/types/servicePage";
import { fetchSanityData } from "@/utils/fetchSanityData";
import { getLang } from "@/i18n/server";

/** Server wrapper: loads the service pages (current language) for the Services dropdown and the page-specific booking link. */
export default async function HeaderWithNav() {
  const lang = await getLang();
  const servicePages = await fetchSanityData<ServicePageLink[]>(
    SERVICE_PAGES_NAV_QUERY,
    { lang },
  ).catch(() => []);

  return <Header servicePages={servicePages || []} />;
}
