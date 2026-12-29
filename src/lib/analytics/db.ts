import "server-only";
import postgres from "postgres";

/**
 * Postgres for the stats dashboard. Any Postgres works; the Vercel Marketplace
 * integrations (Neon, Supabase) inject one of these variables automatically.
 */
const URL_VARS = ["DATABASE_URL", "POSTGRES_URL", "STATS_DATABASE_URL"] as const;

export function databaseUrl(): string | null {
  for (const name of URL_VARS) {
    const v = process.env[name];
    if (v) return v;
  }
  return null;
}

let client: postgres.Sql | null = null;
let schemaReady: Promise<void> | null = null;

/** Shared client (one connection per serverless instance; pooled URLs recommended). */
export function sql(): postgres.Sql {
  const url = databaseUrl();
  if (!url) throw new Error("No database configured (DATABASE_URL / POSTGRES_URL)");
  if (!client) {
    client = postgres(url, {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false, // works through PgBouncer / Neon / Supabase poolers
      ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require",
    });
  }
  return client;
}

/**
 * Tables are created on first use, so connecting a database is the only setup.
 * No IP addresses or personal data are stored: a visit id is a random value
 * that lives in the browser tab only.
 */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    const db = sql();
    schemaReady = db
      .unsafe(
        `
      create table if not exists bv_visits (
        id text primary key,
        started_at timestamptz not null default now(),
        last_at timestamptz not null default now(),
        pages int not null default 1,
        landing text,
        lang text,
        referrer text,
        click text,
        utm_source text,
        utm_medium text,
        utm_campaign text,
        utm_content text,
        utm_term text,
        channel text not null,
        device text,
        browser text,
        country text
      );
      alter table bv_visits add column if not exists browser text;
      alter table bv_visits add column if not exists consent text;
      create index if not exists bv_visits_started_idx on bv_visits (started_at);

      create table if not exists bv_events (
        id bigserial primary key,
        at timestamptz not null default now(),
        visit_id text,
        kind text not null,
        service text,
        target text,
        page text,
        channel text,
        utm_campaign text
      );
      alter table bv_events add column if not exists match text;
      alter table bv_events add column if not exists matched_event bigint;
      create index if not exists bv_events_at_idx on bv_events (at);

      create table if not exists bv_spend (
        id bigserial primary key,
        month date not null,
        channel text not null,
        campaign text,
        amount numeric(12,2) not null,
        note text,
        created_at timestamptz not null default now()
      );

      create table if not exists bv_sales (
        id text primary key,
        at timestamptz not null default now(),
        visit_id text,
        kind text not null,
        amount numeric(12,2) not null,
        currency text,
        channel text
      );
      create index if not exists bv_sales_at_idx on bv_sales (at);

      create table if not exists bv_settings (
        key text primary key,
        value text
      );

      create table if not exists bv_results (
        id bigserial primary key,
        month date not null,
        channel text not null,
        bookings int not null default 0,
        revenue numeric(12,2),
        note text,
        created_at timestamptz not null default now()
      );
      `,
      )
      .then(() => undefined)
      .catch((e) => {
        schemaReady = null;
        throw e;
      });
  }
  return schemaReady;
}
