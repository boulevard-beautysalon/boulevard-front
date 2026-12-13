/** Blog rubrics. Values match the `category` field on blogPost in Sanity. */
export type BlogCategoryValue =
  | "voks"
  | "ansigt"
  | "bryn-vipper"
  | "negle"
  | "krop";

export interface BlogCategory {
  value: BlogCategoryValue;
  label: string;
  /** Main service page for this rubric, used for the "Relateret behandling" box. */
  servicePath: string;
  /** English counterpart of the service page (under /en). */
  servicePathEn: string;
  serviceLabel: string;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    value: "voks",
    label: "Voks",
    servicePath: "/voksbehandling-horsens",
    servicePathEn: "/waxing-horsens",
    serviceLabel: "Voksbehandling i Horsens",
  },
  {
    value: "ansigt",
    label: "Ansigt & hud",
    servicePath: "/ansigtsbehandling-horsens",
    servicePathEn: "/facial-treatment-horsens",
    serviceLabel: "Ansigtsbehandling i Horsens",
  },
  {
    value: "bryn-vipper",
    label: "Bryn & vipper",
    servicePath: "/bryn-og-vipper-horsens",
    servicePathEn: "/brows-and-lashes-horsens",
    serviceLabel: "Bryn og vipper i Horsens",
  },
  {
    value: "negle",
    label: "Negle",
    servicePath: "/negle-horsens",
    servicePathEn: "/nails-manicure-horsens",
    serviceLabel: "Negle i Horsens",
  },
  {
    value: "krop",
    label: "Krop",
    servicePath: "/kropsbehandling-horsens",
    servicePathEn: "/body-treatment-horsens",
    serviceLabel: "Kropsbehandling i Horsens",
  },
];

export const BLOG_CATEGORY_PARAM = "kategori";

export function getBlogCategory(
  value?: string | null,
): BlogCategory | undefined {
  return BLOG_CATEGORIES.find((category) => category.value === value);
}
