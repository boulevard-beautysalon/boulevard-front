import { getT } from "@/i18n/server";
import Container from "@/components/shared/container/Container";
import type { ResultsData } from "@/types/results";
import SilverBadge from "@/components/shared/decor/SilverBadge";
import ResultsSlider from "./ResultsSlider";
import * as motion from "motion/react-client";
import { fadeInAnimation } from "@/utils/animationVariants";

interface ResultsProps {
  data: ResultsData | null;
}

export default async function Results({ data }: ResultsProps) {
  const { t } = await getT();
  const cards = data?.cards?.filter(Boolean) ?? [];

  return (
    <section className="mb-[54px]">
      <Container>
        <motion.div
          initial="hidden"
          whileInView="visible"
          exit="exit"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeInAnimation({ x: -50, delay: 0.3, duration: 1.3 })}
          className="flex flex-row items-center justify-between gap-4 mb-6 lg:mb-[50px]"
        >
          <SilverBadge text={`${t.home.before} | ${t.home.after}`} className="size-[64px] sm:size-[96px] lg:size-[116px]" />
          <h2 className="max-w-[250px] sm:max-w-[380px] lg:max-w-[600px] xl:max-w-[825px] font-evolenta text-[18px] sm:text-[26px] lg:text-[40px] xl:text-[44px] leading-[115%] font-light text-right uppercase text-black">
            {t.home.resultsTitle}
          </h2>
        </motion.div>

        {cards.length > 0 ? (
          <motion.div
            key={`home-page-sevices-text-reveal-card-slider}`}
            initial="hidden"
            whileInView="visible"
            exit="exit"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInAnimation({ y: 30, scale: 0.95, delay: 0.6 })}
            className="w-screen"
          >
            <ResultsSlider cards={cards} />
          </motion.div>
        ) : null}
      </Container>
    </section>
  );
}
