/* ---------- Language (da = default, en) ----------
 * Every query that takes $lang returns content in that language.
 * Documents without a `language` field are Danish.
 * Lists (services, team) and singletons fall back to Danish while nothing is translated yet.
 */
const LANG = `coalesce(language, "da")`;
/** Prefer the $lang document, else the Danish one (for singletons). */
const PREFER_LANG = `${LANG} in [$lang, "da"]] | order(select(${LANG} == $lang => 0, 1))[0]`;
/** For lists: use $lang if any document of this type exists in it, else Danish. */
const listLang = (type: string) =>
  `${LANG} == select(count(*[_type == "${type}" && language == $lang]) > 0 => $lang, "da")`;
/** Link to the same document in the other language (for hreflang + language switcher). */
const TRANSLATION = `"translation": coalesce(
    translationOf->{ "slug": slug.current, "language": coalesce(language, "da") },
    *[_type == ^._type && translationOf._ref == ^._id][0]{ "slug": slug.current, "language": coalesce(language, "da") }
  )`;

/** Поля документа service (спільна проєкція для home / сторінки послуг) */
export const SERVICE_DOCUMENT_PROJECTION = `
  _id,
  title,
  "slug": slug.current,
  hideOnHome,
  homePageDescription,
  servicesPageDescription,
  homePageOrder,
  servicesPageOrder,
  "homePageImage": homePageImage{
    ...,
    "alt": alt
  },
  "servicesPageImageMobile": servicesPageImageMobile{
    ...,
    "alt": alt
  },
  "servicesPageImageDesktop": servicesPageImageDesktop{
    ...,
    "alt": alt
  },
  button{
    label,
    url
  },
  desktopImageSide
`;

/** Головна: лише видимі в слайдері, порядок за homePageOrder (asc) */
export const SERVICES_HOME_QUERY = `*[_type == "service" && hideOnHome != true && ${listLang("service")}] | order(coalesce(homePageOrder, 9999) asc) {
${SERVICE_DOCUMENT_PROJECTION}
}`;

/** Сторінка /services: усі секції, порядок за servicesPageOrder (asc) */
export const SERVICES_PAGE_QUERY = `*[_type == "service" && ${listLang("service")}] | order(coalesce(servicesPageOrder, 9999) asc) {
${SERVICE_DOCUMENT_PROJECTION}
}`;

export const WORKING_HOURS_QUERY = `*[_type == "workingHours"][0]{
  _id,
  title,
  from,
  to
}`;

export const RESULTS_QUERY = `*[_type == "results"][0]{
  _id,
  title,
  cards[]{
    _type,
    _key,
    image{
      ...,
      "alt": alt,
      "dimensions": asset->metadata.dimensions
    },
    beforeImage{
      ...,
      "alt": alt
    },
    afterImage{
      ...,
      "alt": alt
    }
  }
}`;

export const GIFT_CARDS_QUERY = `*[_type == "giftCard"] | order(order asc){
  _id,
  amount,
  description,
  "image": image{
    ...,
    "alt": alt
  },
  popular,
  primary,
  stripeCheckoutUrl,
  stripePriceId,
  "certificatePdf": certificatePdf{
    asset->{
      url,
      originalFilename
    }
  },
  order
}`;

export const TEAM_MEMBERS_QUERY = `*[_type == "teamMember" && ${listLang("teamMember")}] | order(order asc){
  _id,
  order,
  name,
  position,
  link,
  "photo": photo{
    ...,
    "alt": alt
  }
}`;

export const HOME_FAQ_QUERY = `*[_type == "homeFaq" && ${PREFER_LANG}{
  _id,
  title,
  "faq": faqSection{
    ...,
    items[]{
      ...
    }
  }
}`;

export const SERVICES_FAQ_QUERY = `*[_type == "servicesFaq" && ${PREFER_LANG}{
  _id,
  title,
  "faq": faqSection{
    ...,
    items[]{
      ...
    }
  }
}`;

export const HOME_PAGE_SEO_QUERY = `*[_type == "homePageSeo" && ${PREFER_LANG}{
  "seo": seo{
    metaTitle,
    metaDescription,
    keywords,
    "opengraphImage": opengraphImage{
      ...,
      "alt": alt
    },
    "schemaJsonUrl": schemaJson.asset->url
  }
}`;

export const SERVICES_PAGE_SEO_QUERY = `*[_type == "servicesPageSeo" && ${PREFER_LANG}{
  "seo": seo{
    metaTitle,
    metaDescription,
    keywords,
    "opengraphImage": opengraphImage{
      ...,
      "alt": alt
    },
    "schemaJsonUrl": schemaJson.asset->url
  }
}`;

export const ALL_BLOG_POSTS_QUERY = `*[_type == "blogPost" && ${LANG} == $lang] | order(_createdAt desc){
  "language": ${LANG},
  "createdAt": _createdAt,
  "updatedAt": _updatedAt,
  heroTitle,
  heroDescription,
  category,
  "heroDesktopImage": heroDesktopImage{
    ...,
    "alt": alt
  },
  "heroMobileImage": heroMobileImage{
    ...,
    "alt": alt
  },
  "slug": slug.current,
  content[]{
    ...,
    _type == "block" => {
      ...,
      children[]{
        ...,
        marks[]
      }
    },
    _type == "image" => {
      _key,
      _type,
      asset,
      crop,
      hotspot,
      alt
    },
    _type == "table" => {
      _key,
      _type,
      rows[]{
        cells[]
      }
    },
    _type == "blogPostImageGallery" => {
      _key,
      _type,
      images[]{
        _key,
        _type,
        asset,
        crop,
        hotspot,
        alt
      }
    },
    _type == "blogPostContentLink" => {
      _key,
      _type,
      label,
      href,
      blank,
      displayAs,
      buttonVariant
    },
    markDefs[]{
      ...,
      _type == "link" => {
        _key,
        _type,
        href,
        blank
      }
    }
  },
  faq{
    _type,
    "type": _type,
    description,
    items[]{
      _key,
      question,
      answer,
      buttons
    }
  },
  seo{
    metaTitle,
    metaDescription,
    keywords,
    "opengraphImage": opengraphImage{
      ...,
      "alt": alt
    },
    "schemaJsonUrl": schemaJson.asset->url
  }
}`;

export const BLOG_POST_BY_SLUG_QUERY = `*[
  _type == "blogPost" &&
  slug.current == $slug &&
  ${LANG} == $lang
][0]{
  "language": ${LANG},
  ${TRANSLATION},
  "createdAt": _createdAt,
  "updatedAt": _updatedAt,
  heroTitle,
  heroDescription,
  category,
  "heroDesktopImage": heroDesktopImage{
    ...,
    "alt": alt
  },
  "heroMobileImage": heroMobileImage{
    ...,
    "alt": alt
  },
  "slug": slug.current,
  content[]{
    ...,
    _type == "block" => {
      ...,
      children[]{
        ...,
        marks[]
      }
    },
    _type == "image" => {
      _key,
      _type,
      asset,
      crop,
      hotspot,
      alt
    },
    _type == "table" => {
      _key,
      _type,
      rows[]{
        cells[]
      }
    },
    _type == "blogPostImageGallery" => {
      _key,
      _type,
      images[]{
        _key,
        _type,
        asset,
        crop,
        hotspot,
        alt
      }
    },
    _type == "blogPostContentLink" => {
      _key,
      _type,
      label,
      href,
      blank,
      displayAs,
      buttonVariant
    },
    markDefs[]{
      ...,
      _type == "link" => {
        _key,
        _type,
        href,
        blank
      }
    }
  },
  faq{
    _type,
    "type": _type,
    description,
    items[]{
      _key,
      question,
      answer,
      buttons
    }
  },
  seo{
    metaTitle,
    metaDescription,
    keywords,
    "opengraphImage": opengraphImage{
      ...,
      "alt": alt
    },
    "schemaJsonUrl": schemaJson.asset->url
  }
}`;

/* ---------- SEO service landing pages (/[servicePage]) ---------- */

export const SERVICE_PAGE_SLUGS_QUERY = `*[_type == "servicePage" && defined(slug.current)]{
  "slug": slug.current,
  "language": ${LANG},
  _updatedAt
}`;

export const SERVICE_PAGES_NAV_QUERY = `*[_type == "servicePage" && defined(slug.current) && ${LANG} == $lang] | order(coalesce(order, 9999) asc, title asc){
  title,
  navLabel,
  "slug": slug.current,
  "groupKey": coalesce(translationOf->slug.current, slug.current),
  "bookingUrl": bookingButton.url
}`;

export const SERVICE_PAGE_BY_SLUG_QUERY = `*[_type == "servicePage" && slug.current == $slug && ${LANG} == $lang][0]{
  "language": ${LANG},
  ${TRANSLATION},
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  navLabel,
  intro,
  bookingButton,
  heroImage{
    ...,
    "alt": alt
  },
  priceTable[]{ _key, name, price, priceFrom, duration },
  gallery[]{
    ...,
    "alt": alt,
    caption,
    "dimensions": asset->metadata.dimensions{ width, height }
  },
  whatIsTitle,
  whatIs,
  steps,
  aftercare,
  whyUs,
  body,
  "faq": faq{
    description,
    items[]{ _key, question, answer }
  },
  "relatedServices": relatedServices[]->{ title, navLabel, "slug": slug.current, heroImage, intro },
  "relatedPosts": relatedPosts[]->{ heroTitle, heroDescription, category, "slug": slug.current, heroDesktopImage, heroMobileImage },
  updatedAt,
  seo{
    metaTitle,
    metaDescription,
    keywords,
    opengraphImage{
      ...,
      "alt": alt
    }
  }
}`;

/** Site search (header search / voice search). $terms = words with a trailing "*". */
export const SITE_SEARCH_QUERY = `{
  "services": *[_type == "servicePage" && defined(slug.current) && ${LANG} == $lang &&
    [title, navLabel, intro, seo.metaTitle, seo.metaDescription, pt::text(body)] match $terms
  ] | score(title match $terms, navLabel match $terms) | order(_score desc)[0...12]{
    title,
    "slug": slug.current,
    intro
  },
  "posts": *[_type == "blogPost" && defined(slug.current) && ${LANG} == $lang &&
    [heroTitle, heroDescription, pt::text(content)] match $terms
  ] | score(heroTitle match $terms) | order(_score desc)[0...12]{
    heroTitle,
    heroDescription,
    "slug": slug.current,
    "language": ${LANG}
  }
}`;

/** Legal page (privacy / cookies / terms) in the requested language, Danish as fallback. */
export const LEGAL_PAGE_QUERY = `coalesce(
  *[_type == "legalPage" && pageKey == $key && language == $lang][0],
  *[_type == "legalPage" && pageKey == $key && coalesce(language, "da") == "da"][0]
){ title, metaDescription, updatedAt, language, body }`;

/**
 * A page asked for in a language it doesn't exist in (e.g. /en/blog/<danish-slug>
 * from the language switch before hydration). Returns the same slug in any
 * language plus its translations, so the route can redirect instead of 404.
 */
export const SLUG_IN_ANY_LANGUAGE_QUERY = `*[_type == $type && slug.current == $slug && !(_id in path("drafts.**"))][0]{
  "slug": slug.current,
  "language": ${LANG},
  ${TRANSLATION}
}`;
