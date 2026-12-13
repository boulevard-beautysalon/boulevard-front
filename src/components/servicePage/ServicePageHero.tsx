import Image from "next/image";
import * as motion from "motion/react-client";
import Container from "@/components/shared/container/Container";
import PageTitle from "@/components/shared/titles/PageTitle";
import Button from "@/components/shared/buttons/Button";
import type { ServicePage } from "@/types/servicePage";
import { fadeInAnimation, headerVariants } from "@/utils/animationVariants";
import { urlForSanityImage } from "@/utils/getUrlForSanityImage";

interface ServicePageHeroProps {
  page: ServicePage;
}

/**
 * Dark image hero under the fixed header, like the blog and /services heroes:
 * the header's beige nav needs a dark background, and the breadcrumbs sit below it.
 */
export default function ServicePageHero({ page }: ServicePageHeroProps) {
  const bookingUrl = page.bookingButton?.url;
  const bookingLabel =
    page.bookingButton?.label || (page.language === "en" ? "Book now" : "Book tid");
  const image = page.heroImage?.asset ? page.heroImage : null;

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      exit="exit"
      viewport={{ once: true, amount: 0.01 }}
      variants={headerVariants}
      className="relative isolate rounded-b-[18px] overflow-hidden bg-black"
    >
      {image && (
        <Image
          src={urlForSanityImage(image)
            .width(1920)
            .height(1080)
            .fit("crop")
            .url()}
          fill
          alt={image.alt || page.title}
          sizes="100vw"
          className="object-cover z-0"
          priority
          fetchPriority="high"
        />
      )}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background: `linear-gradient(0deg, rgba(0, 0, 0, 0) -36.89%, rgba(0, 0, 0, 0.464) 91.14%, rgba(0, 0, 0, 0) 144.39%),
                       linear-gradient(240.18deg, rgba(0, 0, 0, 0) 19.24%, rgba(0, 0, 0, 0.8) 82.96%)`,
        }}
      />
      <Container className="relative z-[2] pt-[147px] lg:pt-[179px] pb-10 lg:pb-[108px]">
        <PageTitle className="max-w-[978px] mb-6 lg:mb-9 text-beige">
          {page.title}
        </PageTitle>
        <motion.p
          initial="hidden"
          whileInView="visible"
          exit="exit"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeInAnimation({
            scale: 0.85,
            x: 70,
            y: 30,
            delay: 0.4,
            opacity: 0.01,
          })}
          className="max-w-[820px] text-[16px] lg:text-[18px] leading-[150%] text-beige mb-8"
        >
          {page.intro}
        </motion.p>
        {bookingUrl && (
          <div className="max-w-[320px]">
            <Button href={bookingUrl} linkType="external" variant="beige">
              {bookingLabel}
            </Button>
          </div>
        )}
      </Container>
    </motion.section>
  );
}
