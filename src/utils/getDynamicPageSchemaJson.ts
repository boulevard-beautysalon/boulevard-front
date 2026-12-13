import { fetchSanityData } from "./fetchSanityData";
import { fetchSchemaJson } from "./fetchSchemaJson";

export async function getDynamicPageSchemaJson(
  query: string,
  queryParams: Record<string, unknown>,
): Promise<Record<string, unknown> | Array<Record<string, unknown>> | null> {
  try {
    const pageData = await fetchSanityData<{
      seo: {
        schemaJsonUrl?: string;
      } | null;
    }>(query, queryParams);

    if (pageData?.seo?.schemaJsonUrl) {
      return await fetchSchemaJson(pageData.seo.schemaJsonUrl);
    }
  } catch (error) {
    console.error("Failed to fetch schema JSON:", error);
  }

  // No page-specific schema: output nothing. The site-wide BeautySalon schema comes
  // from the layout, and articles get BlogPosting + FAQPage automatically.
  // (The old fallback file described a different business and was removed.)
  return null;
}
