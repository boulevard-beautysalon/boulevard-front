# Analytics kit (traffic → bookings → CAC / ROAS)

A small, self-contained marketing dashboard for client sites built on Next.js
(App Router) and deployed on Vercel. Same idea as the zuhvala.com admin
"Аналітика → Маркетинг", but for service businesses that take bookings in an
external system (Planway here) instead of orders.

## What it measures

| Metric | Where it comes from |
| --- | --- |
| Visits by channel | `Tracker` sends one beacon per tab: UTM tags, ad click id (gclid, fbclid, ttclid, msclkid) and referrer. `channels.ts` maps them to one channel (Google Ads, Meta Ads, SEO, Google Maps/GBP, ChatGPT, Gemini, Perplexity, Copilot, Instagram, …). |
| Booking clicks per service | Any click on a link to the booking system. The service is the `data-track-service` of the nearest block, else the service page the click was on, else the booking account. |
| Confirmed bookings | The booking system redirects to the thank-you page (`/tak?m=<account>`). There, `Tracker` asks the visitor's other open tabs of the site (BroadcastChannel) which visit clicked "Book", and records the booking with that visit's channel. |
| Online revenue | Gift-card Payment Links: `Tracker` adds the visit id as `client_reference_id`; the Stripe webhook calls `recordSale()`. |
| Spend | Entered per month and channel in `/admin` (ads, SEO fee, SMM…). |
| Off-site bookings | Entered per month and channel in `/admin` (phone, Instagram DM…). |
| Revenue from bookings | Bookings × average ticket (set in `/admin`), or the revenue entered by hand. |
| CAC / ROAS | Spend ÷ bookings, revenue ÷ spend, per channel. Monthly numbers are prorated by day for the chosen period. |

Booking clicks and confirmed bookings are also pushed to the GTM `dataLayer`
(`book_click`, `booking_confirmed`) for GA4 and Google Ads conversions.

## Privacy

No cookies, no IP addresses, no personal data. The visit id is random and lives
in the tab's memory. With statistics consent only, it is kept in
`sessionStorage`, so a reload keeps the source. Headless browsers and bots are
ignored.

## Files

```
src/lib/analytics/config.ts      ← the only file to edit per site
src/lib/analytics/channels.ts    channel rules + labels
src/lib/analytics/db.ts          Postgres client, tables created on first use
src/lib/analytics/report.ts      dashboard queries (+ demo data)
src/lib/analytics/sales.ts       recordSale() for payment webhooks
src/lib/analytics/auth.ts        ADMIN_PASSWORD login cookie
src/components/shared/analytics/Tracker.tsx   client tracker (put in the root layout)
src/app/api/t/route.ts           beacon endpoint
src/app/admin/*                  dashboard (own root layout, noindex)
src/app/[lang]/tak/page.tsx      thank-you page after a booking
```

## Install on another site

1. Copy the files above. `npm i postgres`.
2. Edit `config.ts`: site name, host, currency, time zone, booking host and
   accounts, thank-you path, non-service paths.
3. Render `<Tracker />` once in the root layout. If the site has its own
   consent store, swap the `readConsent` import.
4. Make `/admin` skip any i18n proxy/middleware, and add `Disallow: /admin` to robots.txt.
5. Vercel → Storage → Neon (free) → connect to the project (gives
   `DATABASE_URL`). Add `ADMIN_PASSWORD`. Redeploy.
6. In the booking system, set the "after booking" redirect to
   `https://<site><thankYouPath>?m=<account>`.
7. Tag the links you control (GBP website, Instagram bio, ads) with UTM. The
   dashboard lists ready-made links.

Without a database, `/admin` shows labelled demo data, which helps with sales demos.
