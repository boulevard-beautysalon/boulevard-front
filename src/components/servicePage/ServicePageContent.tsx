import Image from "next/image";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import Container from "@/components/shared/container/Container";
import Button from "@/components/shared/buttons/Button";
import { ADDRESS, ADDRESS_URL } from "@/constants/constants";
import type { ServicePage } from "@/types/servicePage";
import { formatServicePrice } from "@/utils/formatServicePrice";
import { urlForSanityImage } from "@/utils/getUrlForSanityImage";
import { getBlogCategory } from "@/constants/blogCategories";
import type { SanityImage } from "@/types/page";
import ServiceGallery, { type ServiceGalleryImage } from "./ServiceGallery";
import { getDictionary } from "@/i18n/dictionary";
import { localizePath } from "@/i18n/config";

function cardImageUrl(image?: SanityImage | null, w = 640, h = 480) {
  if (!image?.asset) return null;
  return urlForSanityImage(image)
    .width(w)
    .height(h)
    .fit("crop")
    .auto("format")
    .url();
}

interface ServicePageContentProps {
  page: ServicePage;
  hoursLine?: string;
}

const sectionTitle =
  "font-evolenta text-[24px] lg:text-[36px] leading-[120%] font-normal uppercase mb-5 lg:mb-7";

function formatUpdatedAt(value: string | undefined, locale: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, {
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
  const lang = page.language === "en" ? "en" : "da";
  const t = getDictionary(lang);
  const href = (path: string) => localizePath(path, lang);
  const bookingUrl = page.bookingButton?.url;
  const bookingLabel = page.bookingButton?.label || t.nav.book;
  const updatedAt = formatUpdatedAt(page.updatedAt || page._updatedAt, t.dateLocale);
  const hasPrices = Boolean(page.priceTable?.length);
  const serviceName = page.navLabel || page.title;

  const galleryImages: ServiceGalleryImage[] = (page.gallery ?? [])
    .filter((image) => image?.asset)
    .map((image) => ({
      key: image._key,
      thumb: urlForSanityImage(image)
        .width(600)
        .height(750)
        .fit("crop")
        .auto("format")
        .url(),
      full: urlForSanityImage(image)
        .width(2000)
        .fit("max")
        .auto("format")
        .url(),
      alt: image.alt || t.service.atSalon(serviceName),
      caption: image.caption,
      width: image.dimensions?.width,
      height: image.dimensions?.height,
    }));

  const whatIsImage =
    page.gallery?.find((image) => image?.asset) ?? page.heroImage;
  const whatIsImageUrl = cardImageUrl(whatIsImage, 700, 860);

  const bookingCta = bookingUrl ? (
    <div className="max-w-[320px]">
      <Button href={bookingUrl} linkType="external" variant="black">
        {bookingLabel}
      </Button>
    </div>
  ) : null;

  return (
    <article className="pt-0 pb-20 lg:pb-30">
      <Container className="flex flex-col gap-14 lg:gap-20 max-w-[960px]">
        {/* 2. Prices */}
        {hasPrices && (
          <section aria-labelledby="priser">
            <h2 id="priser" className={sectionTitle}>
              {t.service.prices}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-black">
                    <th className="py-3 pr-4 font-semibold">{t.service.treatment}</th>
                    <th className="py-3 pr-4 font-semibold whitespace-nowrap">
                      {t.service.price}
                    </th>
                    <th className="py-3 font-semibold whitespace-nowrap">
                      {t.service.time}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {page.priceTable!.map((row, index) => (
                    <tr
                      key={row._key || index}
                      className="border-b border-black/15"
                    >
                      <td className="py-3 pr-4">{row.name}</td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {formatServicePrice(row, lang)}
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        {row.duration || "–"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {bookingCta && <div className="mt-8">{bookingCta}</div>}
          </section>
        )}

        {/* 2b. Gallery (Sanity: servicePage.gallery) */}
        <ServiceGallery images={galleryImages} title={t.service.gallery} />

        {/* 3. Hvad er …? */}
        {page.whatIs && (
          <section
            aria-labelledby="hvad-er"
            className={
              whatIsImageUrl
                ? "grid gap-8 md:grid-cols-[1fr_minmax(0,340px)] md:items-center"
                : undefined
            }
          >
            <div>
              <h2 id="hvad-er" className={sectionTitle}>
                {page.whatIsTitle || t.service.whatIs(serviceName)}
              </h2>
              <p className="leading-[150%]">{page.whatIs}</p>
            </div>
            {whatIsImageUrl && (
              <div className="relative aspect-[4/5] overflow-hidden rounded-[18px]">
                <Image
                  src={whatIsImageUrl}
                  alt={whatIsImage?.alt || t.service.inHorsens(serviceName)}
                  fill
                  sizes="(min-width: 768px) 340px, 100vw"
                  className="object-cover"
                />
              </div>
            )}
          </section>
        )}

        {/* 4. Steps */}
        {page.steps?.length ? (
          <section aria-labelledby="saadan-foregaar">
            <h2 id="saadan-foregaar" className={sectionTitle}>
              {t.service.steps}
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
              {t.service.aftercare}
            </h2>
            <BulletList items={page.aftercare} />
          </section>
        ) : null}

        {/* 6. Why us */}
        {page.whyUs?.length ? (
          <section aria-labelledby="hvorfor-boulevard">
            <h2 id="hvorfor-boulevard" className={sectionTitle}>
              {t.service.whyUs}
            </h2>
            <BulletList items={page.whyUs} />
          </section>
        ) : null}

        {/* 7. Optional free text */}
        {page.body?.length ? (
          <section className="flex flex-col gap-4 leading-[150%] [&_h2]:font-evolenta [&_h2]:text-[24px] lg:[&_h2]:text-[32px] [&_h2]:leading-[120%] [&_h2]:uppercase [&_h2]:mt-6 first:[&_h2]:mt-0 [&_h3]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-brown [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
            <PortableText value={page.body} />
          </section>
        ) : null}

        {/* 8. Internal links: articles + other treatments as photo cards */}
        {page.relatedPosts?.length ? (
          <section aria-labelledby="laes-mere">
            <h2 id="laes-mere" className={sectionTitle}>
              {t.service.readMore(serviceName.toLowerCase())}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {page.relatedPosts.map((post) => {
                const img = cardImageUrl(
                  post.heroDesktopImage || post.heroMobileImage,
                );
                const category = getBlogCategory(post.category);
                return (
                  <li key={post.slug}>
                    <Link
                      href={href(`/blog/${post.slug}`)}
                      className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-black/15 transition-colors hover:border-black"
                    >
                      {img && (
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <Image
                            src={img}
                            alt={post.heroDesktopImage?.alt || post.heroTitle}
                            fill
                            sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 100vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        {category && (
                          <span className="text-[12px] uppercase text-brown">
                            {category.label}
                          </span>
                        )}
                        <span className="font-semibold leading-[130%]">
                          {post.heroTitle}
                        </span>
                        <span className="mt-auto pt-2 text-[13px] underline underline-offset-4">
                          {t.blog.readArticle}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {page.relatedServices?.length ? (
          <section aria-labelledby="andre-behandlinger">
            <h2 id="andre-behandlinger" className={sectionTitle}>
              {t.service.otherTreatments}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {page.relatedServices.map((service) => {
                const img = cardImageUrl(service.heroImage, 640, 420);
                return (
                  <li key={service.slug}>
                    <Link
                      href={href(`/${service.slug}`)}
                      className="group relative flex aspect-[3/2] items-end overflow-hidden rounded-[16px] bg-black p-4 text-beige"
                    >
                      {img && (
                        <Image
                          src={img}
                          alt={service.heroImage?.alt || service.title}
                          fill
                          sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 100vw"
                          className="object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-60"
                        />
                      )}
                      <span className="relative z-[1] font-evolenta text-[20px] uppercase leading-[120%]">
                        {service.navLabel || service.title} →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 underline underline-offset-4">
              <Link href={href("/services")}>{t.service.allTreatments}</Link>
              <Link href={href("/blog")}>{t.nav.blog}</Link>
              <Link href="/gavekort">{t.nav.giftCard}</Link>
            </p>
          </section>
        ) : null}

        {bookingUrl && (
          <section className="flex flex-col items-start gap-5 rounded-[20px] bg-black p-8 lg:p-10 text-beige md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-evolenta text-[22px] lg:text-[28px] uppercase leading-[120%]">
                {t.service.ready(serviceName.toLowerCase())}
              </p>
              <p className="mt-2 text-[14px] opacity-80">
                {t.service.readyText}
              </p>
            </div>
            <div className="w-full max-w-[260px]">
              <Button href={bookingUrl} linkType="external" variant="beige">
                {bookingLabel}
              </Button>
            </div>
          </section>
        )}

        {/* 9. Find os + updated date */}
        <section
          aria-labelledby="find-os"
          className="flex flex-col gap-2 border-t border-black/15 pt-8"
        >
          <h2 id="find-os" className="font-semibold uppercase">
            {t.service.findUs}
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
          {hoursLine && (
            <p>
              {t.service.openingHours}: {hoursLine}
            </p>
          )}
          {updatedAt && (
            <p className="text-[12px] lg:text-[14px] opacity-70">
              {t.service.updated}: <time dateTime={page.updatedAt}>{updatedAt}</time>
            </p>
          )}
        </section>
      </Container>
    </article>
  );
}
