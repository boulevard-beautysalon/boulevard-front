import axios from "axios";
import { client } from "@/lib/sanityClient";

export const fetchSanityData = async <T = unknown>(
  query: string,
  params: Record<string, unknown> = {},
): Promise<T> => {
  // Queries written for two languages use $lang; default to Danish when a caller does not pass it.
  if (query.includes("$lang") && params.lang === undefined) {
    params = { ...params, lang: "da" };
  }
  try {
    if (typeof window === "undefined") {
      return await client.fetch<T>(query, params);
    }

    const response = await axios.post(
      "/api/sanity",
      {
        query,
        params,
      },
      {
        headers: { "Content-Type": "application/json" },
      },
    );

    return response.data as T;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    throw new Error("Failed to fetch Sanity data");
  }
};
