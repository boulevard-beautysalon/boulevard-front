/** Alt texts for the photos that live in /public. Photos from Sanity have their own `alt` field. */
export const IMAGE_ALTS = {
  homeHero: {
    da: "BOULEVARD Beauty Salon skilt på spejlet i salonen i Horsens",
    en: "BOULEVARD Beauty Salon sign on the mirror in the Horsens salon",
  },
  blogHero: {
    da: "Boulevard Beauty Salon blog: tips om voks, hudpleje, bryn, vipper og negle",
    en: "Boulevard Beauty Salon blog: tips on waxing, skincare, brows, lashes and nails",
  },
  servicesHero: {
    da: "Behandlinger hos Boulevard Beauty Salon i Horsens",
    en: "Treatments at Boulevard Beauty Salon in Horsens",
  },
  course: {
    da: "Vokskursus hos Boulevard Beauty Salon i Horsens",
    en: "Waxing course at Boulevard Beauty Salon in Horsens",
  },
  giftCardFront: {
    da: "Boulevard Beauty Salon gavekort, forside",
    en: "Boulevard Beauty Salon gift card, front",
  },
  giftCardBack: {
    da: "Boulevard Beauty Salon gavekort, bagside",
    en: "Boulevard Beauty Salon gift card, back",
  },
  about: {
    da: "Boulevard Beauty Salon, Kongensgade 19 i Horsens",
    en: "Boulevard Beauty Salon, Kongensgade 19 in Horsens",
  },
  map: {
    da: "Kort: Boulevard Beauty Salon, Kongensgade 19, 8700 Horsens",
    en: "Map: Boulevard Beauty Salon, Kongensgade 19, 8700 Horsens",
  },
  teamMember: {
    da: (name: string) => `${name}, Boulevard Beauty Salon i Horsens`,
    en: (name: string) => `${name}, Boulevard Beauty Salon in Horsens`,
  },
} as const;
