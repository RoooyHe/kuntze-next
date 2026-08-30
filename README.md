# Kuntze — Tea Price Tracker

> 记录茶价，算清斤价 — Turn every tea purchase into comparable price data.

Kuntze is a single-tenant, internal tea price tracking tool. Record a purchase once — total price, grams per piece, and piece count — and Kuntze automatically derives the gram price, jin price (per 500 g), and per-brew prices (5 g / 6 g / 7 g / 8.3 g), then plots the price trend over time.

Built with [Next.js](https://nextjs.org) (App Router) and [Supabase](https://supabase.com) (auth + Postgres).

## Features

- **Quick price entry** (`/`) — search or pick a series/bundle, type the total price, press Enter. Specs are looked up automatically; a price trend chart updates right next to the input. Toggle to show only tracked series.
- **Price monitoring** (`/price`) — every price record for a SKU, with a trend chart (total & list price, jin price, common brew sizes) and full CRUD.
- **Series management** (`/series`) — brand, origin, year, spec (grams per piece × pieces), list price, tracking flag, and multi-select aromas. Tea SKUs are auto-synced per selected aroma.
- **Bundle management** (`/bundle`) — a bundle is its own SKU composed of tea SKUs; total grams are aggregated on the fly from `bundle_item`, never mixed with single-item specs.
- **SKU management** (`/sku`) — unified view of all tea and bundle SKUs with code, brand/series/aroma linkage, and list price.
- **Tea classification** (`/tea-class`) — a three-level tree: category → variety → aroma.
- **Brand management** (`/brand`) — simple CRUD.
- **Public landing page** (`/marketing`) — feature/spec/pricing/FAQ page that is the only crawlable route.

## Price calculation spec

| Metric | Source | Formula |
| --- | --- | --- |
| 总价 total price | entered | actual amount paid |
| 总克重 total grams | auto | tea SKU: `series.gram_per_piece × series.piece_count`; bundle: `Σ (bundle_item.piece_count × gram_per_piece)` |
| 克价 gram price | auto | `total_price ÷ total_grams` |
| 斤价 jin price | auto | `gram_price × 500` |
| 泡法单价 brew price | auto | `gram_price × 5g / 6g / 7g / 8.3g` |

## Tech stack

- **Next.js 16.3.1** (App Router), **React 19**, **TypeScript 5** (strict mode)
- **Supabase** — `@supabase/ssr` + `@supabase/supabase-js` for auth, database, and SSR cookie handling
- **Tailwind CSS 4** with a custom design-token system (`tokens.css`, coral/warm-grey theme)
- **shadcn/ui** components (`@/components/ui`) + `lucide-react` icons
- **recharts** for price trend charts
- **class-variance-authority** + `clsx` + `tailwind-merge`

## Getting started

### Prerequisites

- Node.js 20+ and your favorite package manager (`bun`, `npm`, `pnpm`, or `yarn`)
- A Supabase project (for auth and the Postgres database)

### Environment variables

Create a `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

No other secrets are required — all database access goes through the Supabase anon key scoped by RLS policies.

### Install & run

```bash
bun install        # or npm install / pnpm install
bun run dev        # start the dev server (Next.js)
```

Production:

```bash
bun run build
bun run start
```

### Database setup

Migrations live in `supabase/migrations/` and are applied in order:

1. `0001_series_spec_slim_price_monitor.sql` — moves gram/piece specs onto `series`, slims `price_monitor` to price-only records.
2. `0002_series_tracking.sql` — adds the `is_tracked` flag to `series`.
3. `0003_sku_code_aroma.sql` — adds unique SKU `code` and the `aroma_id` link to `tea_class`.

Apply them via the Supabase CLI (`supabase db push`) or the Supabase SQL editor.

## Database schema

```
brand ──< series ──< sku ──< price_monitor
                     │
                     ├──< bundle (1:1 with sku, kind='bundle')
                     │      └──< bundle_item >── tea_sku_id → sku
                     │
                     └── aroma_id → tea_class (category → variety → aroma)
```

| Table | Purpose |
| --- | --- |
| `brand` | id, name, created_at |
| `series` | id, brand_id, name, year, origin, gram_per_piece, piece_count, list_price, is_tracked, created_at |
| `sku` | id, kind (`'tea'` / `'bundle'`), name, code (unique), list_price, series_id, aroma_id, created_at |
| `bundle` | sku_id (one-to-one with `sku`) |
| `bundle_item` | bundle_sku_id, tea_sku_id, piece_count, gram_per_piece |
| `price_monitor` | id, sku_id, total_price, recorded_at |
| `tea_class` | id, name, level (`category` / `variety` / `aroma`), parent_id (self-referential tree) |
| `series_aroma` | join table `series_id` ↔ `aroma_id` |
| `tea_class_tree` (view) | flattened category / variety / aroma rows |

Typed Supabase client generated types: `src/lib/supabase/database.types.ts`.

## Project structure

```
src/
  app/            # App Router pages & layouts
    api/price/trend/   # trend API route (enriches records with derived prices)
  components/     # shared React components (shells, forms, charts, nav, ui/)
  lib/            # utils, formatting, Supabase client factories
    supabase/     # server.ts, client.ts, middleware.ts, database.types.ts
  middleware.ts   # session refresh + auth redirects
supabase/
  migrations/     # SQL migrations
public/           # static assets
```

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | auth | Quick price entry + live trend chart |
| `/login`, `/register` | public | Supabase email/password auth |
| `/marketing` | public | Landing page (crawlable) |
| `/series` | auth | Series list / new / detail / edit |
| `/bundle` | auth | Bundle list / new / detail / edit |
| `/sku` | auth | SKU list |
| `/price` | auth | Price records + trend chart; new / detail / edit |
| `/tea-class` | auth | Three-level classification tree |
| `/brand` | auth | Brand CRUD |
| `/api/price/trend` | auth | Trend JSON for a SKU |

All routes except `/login`, `/register`, `/marketing`, and static assets are protected by middleware (`src/middleware.ts`), which refreshes the Supabase session cookie and redirects unauthenticated visitors to `/login`.

## Development conventions

- **Server Components** fetch data directly with `createClient()` from `@/lib/supabase/server`; pages that must not be cached use `export const dynamic = "force-dynamic"`.
- **Client Components** start with `"use client"` and use the browser client from `@/lib/supabase/client`.
- UI strings are Chinese (Simplified); inline error/loading states such as 加载失败 / 保存中… / 暂无数据.
- Path alias `@/*` maps to `./src/*`.
- No global state management library — state is local or passed down from Server Components.
- No test framework is configured yet; tests (if added) should live next to the code they cover.

## Deployment

Deploy to **Vercel** as a standard Next.js app with the two environment variables above. `next build` → `next start` is the production flow.

## License

Private project — no license is currently specified.