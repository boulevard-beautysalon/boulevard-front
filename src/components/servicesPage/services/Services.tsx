import ServiceSection from "@/components/shared/serviceSection/ServiceSection";
import type { Service } from "@/types/service";
import { servicePagePath } from "@/constants/serviceLinks";
import { getT } from "@/i18n/server";

interface ServicesProps {
  services: Service[];
}

export default async function Services({ services }: ServicesProps) {
  if (!services || !services.length) return null;
  const { t, lang } = await getT();

  return services.map((service, index) => (
    <ServiceSection
      key={service._id}
      service={service}
      isFirst={index === 0}
      pageHref={servicePagePath(service.slug, lang)}
      pageLabel={t.service.readMore(service.title)}
    />
  ));
}
