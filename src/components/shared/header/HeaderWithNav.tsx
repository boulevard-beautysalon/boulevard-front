import Header from "./Header";
import { SERVICE_PAGES_NAV_QUERY } from "@/lib/queries";
import type { ServicePageLink } from "@/types/servicePage";
import { fetchSanityData } from "@/utils/fetchSanityData";

/** Server wrapper: loads the service pages for the Services dropdown and the page-specific booking link. */
export default async function HeaderWithNav() {
  const servicePages = await fetchSanityData<ServicePageLink[]>(
    SERVICE_PAGES_NAV_QUERY,
  ).catch(() => []);

  return <Header servicePages={servicePages || []} />;
}
