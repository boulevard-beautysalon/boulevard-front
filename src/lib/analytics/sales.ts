import "server-only";
import { databaseUrl, ensureSchema, sql } from "./db";

/**
 * Records an online sale (e.g. a gift card paid via a Stripe Payment Link) for the
 * stats dashboard. The Tracker adds the visit id as client_reference_id, so the sale
 * gets the channel of the visit. Never throws: stats must not break a webhook.
 */
export async function recordSale(sale: {
  id: string;
  kind: string;
  amount: number;
  currency?: string | null;
  visitId?: string | null;
}) {
  if (!databaseUrl()) return;
  try {
    await ensureSchema();
    const db = sql();
    const visitId = sale.visitId && /^[a-z0-9]{8,40}$/i.test(sale.visitId) ? sale.visitId : null;
    await db`
      insert into bv_sales (id, visit_id, kind, amount, currency, channel)
      select ${sale.id}, ${visitId}, ${sale.kind}, ${sale.amount}, ${sale.currency ?? null},
        coalesce(v.channel, 'unknown')
      from (select 1) x left join bv_visits v on v.id = ${visitId}
      on conflict (id) do nothing`;
  } catch (e) {
    console.error("[stats] recordSale failed", e);
  }
}
