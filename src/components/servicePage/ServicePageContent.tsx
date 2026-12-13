import Image from "next/image";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import Container from "@/components/shared/container/Container";
import PageTitle from "@/components/shared/titles/PageTitle";
import Button from "@/components/shared/buttons/Button";
import { ADDRESS, ADDRESS_URL } from "@/constants/constants";
import type { ServicePage } from "@/types/servicePage";
import { formatServicePrice } from "@/utils/formatServicePrice";
import { urlForSanityImage } from "@/utils/getUrlForSanityImage";

interface ServicePageContentProps {
  page: ServicePage;
  hoursLine?: string;
}

const sectionTitle =
  "font-evolenta text-[24px] lg:text-[36px] leading-[120%] font-normal uppercase mb-5 lg:mb-7";

function formatUpdatedAt(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("da-DK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="flex gap-4">
          <span className="mt-[6px] size-2 shrink-0 rounded-full bg-black" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ServicePageContent({
  page,
  hoursLine,
}: ServicePageContentProps) {
  const bookingUrl = page.bookingButton?.url;
  const bookingLabel = page.bookingButton?.label || "Book tid";
  const updatedAt = formatUpdatedAt(page.updatedAt || page._updatedAt);
  const hasPrices = Boolean(page.priceTable?.length);

  const bookingCta = bookingUrl ? (
    <div className="max-w-[320px]">
      <Button href={bookingUrl} linkType="external" variant="black">
        {bookingLabel}
      </Button>
    </div>
  ) : null;

  return (
    <article className="pb-20 lg:pb-30">
      {/* 1. H1 + direct answer + booking (above the fold) */}
      <Container className="pt-6 lg:pt-10 pb-12 lg:pb-20">
        <div className="lg:flex lg:items-start lg:gap-12">
          <div className="lg:flex-1">
            <PageTitle className="mb-6 lg:mb-8">{page.title}</PageTitle>
            <p className="text-[16px] lg:text-[18px] leading-[150%] font-normal mb-8 max-w-[720px]">
              {page.intro}
            </p>
            {bookingCta}
          </div>
          {page.heroImage?.asset && (
            <div className="mt-10 lg:mt-0 lg:w-[460px] shrink-0 overflow-hidden rounded-[24px]">
              <Image
                src={urlForSanityImage(page.heroImage)
                  .width(920)
                  .height(1040)
                  .fit("crop")
                  .url()}
                alt={page.heroImage.alt || page.title}
                width={920}
                height={1040}
                priority
                sizes="(min-width: 1024px) 460px, 100vw"
                className="h-auto w-full object-cover"
              />
            </div>
          )}
        </div>
      </Container>

      <Container className="flex flex-col gap-14 lg:gap-20 max-w-[960px]">
        {/* 2. Prices */}
        {hasPrices && (
          <section aria-labelledby="priser">
            <h2 id="priser" className={sectionTitle}>
              Priser
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-black">
                    <th className="py-3 pr-4 font-semibold">Behandling</th>
                    <th className="py-3 pr-4 font-semibold whitespace-nowrap">Pris</th>
                    <th className="py-3 font-semibold whitespace-nowrap">Tid</th>
                  </tr>
                </thead>
                <tbody>
                  {page.priceTable!.map((row, index) => (
                    <tr key={row._key || index} className="border-b border-black/15">
                      <td className="py-3 pr-4">{row.name}</td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {formatServicePrice(row)}
                      </td>
                      <td className="py-3 whitespace-nowrap">{row.duration || "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {bookingCta && <div className="mt-8">{bookingCta}</div>}
          </section>
        )}

        {/* 3. Hvad er …? */}
        {page.whatIs && (
          <section aria-labelledby="hvad-er">
            <h2 id="hvad-er" className={sectionTitle}>
              {page.whatIsTitle || `Hvad er ${page.navLabel || page.title}?`}
            </h2>
            <p className="leading-[150%]">{page.whatIs}</p>
          </section>
        )}

        {/* 4. Steps */}
        {page.steps?.length ? (
          <section aria-labelledby="saadan-foregaar">
            <h2 id="saadan-foregaar" className={sectionTitle}>
              Sådan foregår behandlingen
            </h2>
            <ol className="flex flex-col gap-3 list-decimal pl-5">
              {page.steps.map((step, index) => (
                <li key={`${index}-${step}`} className="leading-[150%] pl-2">
                  {step}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {/* 5. Aftercare */}
        {page.aftercare?.length ? (
          <section aria-labelledby="efterpleje">
            <h2 id="efterpleje" className={sectionTitle}>
              Efterpleje
            </h2>
            <BulletList items={page.aftercare} />
          </section>
        ) : null}

        {/* 6. Why us */}
        {page.whyUs?.length ? (
          <section aria-labelledby="hvorfor-boulevard">
            <h2 id="hvorfor-boulevard" className={sectionTitle}>
              Hvorfor vælge Boulevard?
            </h2>
            <BulletList items={page.whyUs} />
          </section>
        ) : null}

        {/* 7. Optional free text */}
        {page.body?.length ? (
          <section className="flex flex-col gap-4 leading-[150%] [&_h2]:font-evolenta [&_h2]:text-[24px] [&_h2]:uppercase [&_h3]:font-semibold [&_a]:underline">
            <PortableText value={page.body} />
          </section>
        ) : null}

        {/* 8. Internal links */}
        {(page.relatedServices?.length || page.relatedPosts?.length) && (
          <section aria-labelledby="se-ogsaa">
            <h2 id="se-ogsaa" className={sectionTitle}>
              Se også
            </h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 underline underline-offset-4">
              {page.relatedServices?.map((service) => (
                <li key={service.slug}>
                  <Link href={`/${service.slug}`}>{service.title}</Link>
                </li>
              ))}
              {page.relatedPosts?.map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`}>{post.heroTitle}</Link>
                </li>
              ))}
              <li>
                <Link href="/services">Alle behandlinger</Link>
              </li>
              <li>
                <Link href="/gavekort">Gavekort</Link>
              </li>
            </ul>
          </section>
        )}

        {/* 9. Find os + updated date */}
        <section
          aria-labelledby="find-os"
          className="flex flex-col gap-2 border-t border-black/15 pt-8"
        >
          <h2 id="find-os" className="font-semibold uppercase">
            Find os
          </h2>
          <p>
            Boulevard Beauty Salon ·{" "}
            <a
              href={ADDRESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              {ADDRESS}
            </a>
          </p>
          {hoursLine && <p>Åbningstider: {hoursLine}</p>}
          {updatedAt && (
            <p className="text-[12px] lg:text-[14px] opacity-70">
              Opdateret: <time dateTime={page.updatedAt}>{updatedAt}</time>
            </p>
          )}
        </section>
      </Container>
    </article>
  );
}
