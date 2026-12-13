import type { ServicePagePriceRow } from "@/types/servicePage";

const NUMBER_FORMAT = new Intl.NumberFormat("da-DK");

/** "fra 350 kr." / "350 kr." / "Spørg i salonen" (English: "from 350 DKK" / "Ask in the salon"). */
export function formatServicePrice(
  row: ServicePagePriceRow,
  lang: "da" | "en" = "da",
): string {
  if (typeof row.price !== "number")
    return lang === "en" ? "Ask in the salon" : "Spørg i salonen";
  const amount =
    lang === "en"
      ? `${NUMBER_FORMAT.format(row.price)} DKK`
      : `${NUMBER_FORMAT.format(row.price)} kr.`;
  if (row.priceFrom === false) return amount;
  return lang === "en" ? `from ${amount}` : `fra ${amount}`;
}

/** Lowest listed price, used as the Offer price in the Service schema. */
export function getLowestPrice(rows?: ServicePagePriceRow[]): number | null {
  const prices = (rows || [])
    .map((row) => row.price)
    .filter((price): price is number => typeof price === "number");
  return prices.length ? Math.min(...prices) : null;
}
