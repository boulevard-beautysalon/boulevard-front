import type { AppLightboxSlide } from "@/components/shared/lightbox/AppLightbox";
import type { Locale } from "@/i18n/config";
import { resultAlt } from "./resultsAlt";
import type { ResultsCard } from "@/types/results";
import { urlForSanityImage } from "@/utils/getUrlForSanityImage";

export type ResultsCardLightboxMeta =
  | { role: "single"; index: number }
  | { role: "beforeAfter"; beforeIndex: number; afterIndex: number };

export function buildResultsLightboxModel(cards: ResultsCard[], lang: Locale) {
  const slides: AppLightboxSlide[] = [];
  const metaByKey = new Map<string, ResultsCardLightboxMeta>();

  for (const card of cards) {
    if (card._type === "resultsImageCard") {
      const index = slides.length;
      metaByKey.set(card._key, { role: "single", index });
      slides.push({
        src: urlForSanityImage(card.image).width(2400).height(2400).fit("max").url(),
        alt: resultAlt(card.image, lang),
      });
    } else {
      const beforeIndex = slides.length;
      slides.push({
        src: urlForSanityImage(card.beforeImage).width(2400).fit("max").url(),
        alt: resultAlt(card.beforeImage, lang, "before"),
      });
      slides.push({
        src: urlForSanityImage(card.afterImage).width(2400).fit("max").url(),
        alt: resultAlt(card.afterImage, lang, "after"),
      });
      metaByKey.set(card._key, {
        role: "beforeAfter",
        beforeIndex,
        afterIndex: beforeIndex + 1,
      });
    }
  }

  return { slides, metaByKey };
}
