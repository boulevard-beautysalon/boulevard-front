import type { ServicePagePriceRow } from "@/types/servicePage";

const NUMBER_FORMAT = new Intl.NumberFormat("da-DK");

/** "fra 350 kr." / "350 kr." / "Spørg i salonen" — Danish price label. */
export function formatServicePrice(row: ServicePagePriceRow): string {
  if (typeof row.price !== "number") return "Spørg i salonen";
  const amount = `${NUMBER_FORMAT.format(row.price)} kr.`;
  return row.priceFrom === false ? amount : `fra ${amount}`;
}

/** Lowest listed price, used as the Offer price in the Service schema. */
export function getLowestPrice(rows?: ServicePagePriceRow[]): number | null {
  const prices = (rows || [])
    .map((row) => row.price)
    .filter((price): price is number => typeof price === "number");
  return prices.length ? Math.min(...prices) : null;
}
