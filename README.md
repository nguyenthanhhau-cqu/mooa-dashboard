# mooa.petelier — Atelier

A premium internal admin dashboard for **mooa.petelier**, a pet lifestyle
startup brand. This is the UI/UX foundation only (front-end, mocked data) —
no backend yet.

## Design

- Warm cream + beige base, brown accent `#4c3427`
- Elegant glassmorphism on every surface (sidebar, cards, topbar)
- Soft shadows, large 28–36 px radii, ambient gradient blobs
- `Fraunces` display serif paired with `Inter` for UI
- Smooth Framer Motion micro-interactions on every page

## Stack

- **Next.js 16** (App Router, Turbopack)
- **React 19** + **TypeScript**
- **Tailwind CSS v4** (theme tokens in `src/app/globals.css`)
- **Framer Motion** for animations
- **Lucide React** for iconography

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
```

## Pages

| Path          | What's inside                                                     |
| ------------- | ----------------------------------------------------------------- |
| `/`           | Dashboard — KPI cards, revenue area chart, channel donut, recent orders table, low-stock list, conversion tiles |
| `/orders`     | Orders table with status filters, search, summary tiles, pagination |
| `/inventory`  | Inventory cards with stock bars, variants, SKU, low-stock alerts  |
| `/products`   | Catalog grid (grid/list toggle), collection filters, colour swatches |
| `/customers`  | Segmented customer profile cards (VIP / Loyal / New / At risk)    |
| `/analytics`  | Monthly revenue, orders trend bar chart, top products, cohort heatmap |
| `/integrations/spx` | Phase 1 SPXVN connection test — pings the SPX OpenAPI from the server with HMAC-signed credentials, shows HTTP status, response body, and error diagnosis |
| `/settings`   | Tabbed: Store · Notifications · Payment · Shipping · Team · Plan  |

## Structure

```
src/
├─ app/                     # App Router pages (one folder per route)
├─ components/
│  ├─ layout/   AppShell · Sidebar · Topbar
│  ├─ ui/       Card · PageHeader · StatusTag
│  ├─ charts/   AreaChart · BarChart · DonutChart (custom SVG)
│  └─ dashboard/StatCard
└─ lib/
   ├─ cn.ts                 # clsx + tailwind-merge
   └─ mock.ts               # mock orders / products / customers / charts
```

All data lives in `src/lib/mock.ts` — swap it for live data when the backend is ready.

## Integrations

### SPXVN (Shopee Express Vietnam) — Phase 1

A flexible, server-side connection test that verifies your SPX **Account ID**
and **Secret Key** can authenticate against the SPX OpenAPI **before** the
full shipment-creation flow is built.

1. Copy `.env.example` → `.env.local` and fill in `SPX_ACCOUNT_ID` &
   `SPX_SECRET_KEY` (optionally override `SPX_API_BASE_URL`,
   `SPX_TEST_PATH`, `SPX_AUTH_MODE`, `SPX_TIMEOUT_MS`).
2. Restart `npm run dev`.
3. Open `/integrations/spx` and click **Test SPX Connection**.

Notes:

- Secret key is **only** read on the server (`src/lib/spx.ts`) and is never
  serialized to the browser or echoed in responses.
- The signing recipe (`${accountId}${path}${timestamp}${body}` → HMAC-SHA256)
  and request path live in one place — adjust `buildSignaturePayload` /
  `buildAuthHeaders` in `src/lib/spx.ts` if your SPX surface uses a
  different format.
- The route handler (`src/app/api/test-spx/route.ts`) categorizes errors
  (`missing_credentials`, `auth`, `timeout`, `network`, `http_error`, …)
  so the UI can surface friendly messages.
