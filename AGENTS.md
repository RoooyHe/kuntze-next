<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project overview

Kuntze is a tea price tracking application built with Next.js and Supabase. The product is a single-tenant internal tool for recording tea purchase prices, calculating gram/jin/brew-unit prices, and visualizing price trends over time.

Domain model: Brand → Series → SKU. SKUs can be standalone tea items or Bundles (combinations of other SKUs). A `tea_class` tree (category/variety/aroma) provides three-level classification. Price records (`price_monitor`) are always attached to a SKU.

## Key directories

- `src/app/` — Next.js App Router pages and layouts.
- `src/components/` — Shared React components. Shells (`app-shell.tsx`, `admin-shell.tsx`), forms, charts, navigation.
- `src/lib/` — Utilities, Supabase client/server factories, formatting helpers.
- `supabase/migrations/` — SQL migrations for the project database.
- `public/` — Static assets.

# Build and test commands

```bash
bun run dev      # start dev server (Next.js 16)
bun run build    # production build
bun run start    # start production server
```

No test runner or test framework is configured in this project. There are no `*.test.ts`/`*.spec.ts` files under `src/`.

# Technology stack

- **Next.js 16.3.1** with App Router, React 19, TypeScript 5
- **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) for auth, database, and SSR cookie handling
- **Tailwind CSS 4** via `@tailwindcss/postcss`, with `tw-animate-css` and a custom design token system
- **shadcn/ui** (base-nova style, RSC enabled, `lucide-react` icons)
- **recharts** for price trend charts
- **class-variance-authority** + `clsx` + `tailwind-merge` for component styling

# Code style guidelines

- TypeScript strict mode (`"strict": true` in `tsconfig.json`).
- Path alias: `@/*` maps to `./src/*`.
- Components are `.tsx` files; utilities are `.ts`.
- Use `"use client"` at the top of any component using React hooks, browser APIs, or Supabase browser client.
- Server Components fetch data directly with `createClient()` from `@/lib/supabase/server`.
- Error handling is inline: UI shows localized strings like "加载失败：…" / "保存中…" / "暂无数据".
- Strings in the UI are in Chinese; the app locale is Chinese (Simplified).

## Design system

- Custom CSS tokens live in `tokens.css` (coral/warm-grey theme, `data-theme="studio"` variant).
- `globals.css` imports tokens, Tailwind, shadcn, and exposes `@theme inline` variables.
- `cn()` from `@/lib/utils` is the standard class-merge helper.
- UI components under `@/components/ui` are shadcn-generated. Do not edit them directly unless adding behavior; prefer composing them.

# Runtime architecture

## Authentication

- Supabase Auth (email/password) is used for login and registration.
- `src/middleware.ts` wraps every request with `updateSession()` from `@/lib/supabase/middleware.ts`.
- Middleware refreshes the Supabase session cookie and redirects unauthenticated users to `/login`.
- Public routes: `/login`, `/register`, `/marketing`, and static assets. All other routes require a session.

## Supabase client factories

- `src/lib/supabase/server.ts` — Server Component / Server Action client. Uses `cookies()` from `next/headers`.
- `src/lib/supabase/client.ts` — Browser client for Client Components. Uses `createBrowserClient`.
- `src/lib/supabase/middleware.ts` — Edge middleware client. Reads/writes cookies on `NextRequest`.

## Routing structure

- `/` — Quick price entry (authenticated). Renders `QuickPriceEntry`.
- `/login`, `/register` — Auth pages (public).
- `/marketing` — Public marketing/landing page. Separate editorial CSS (`marketing/marketing.css`).
- `/series`, `/bundle`, `/sku`, `/price`, `/tea-class`, `/brand` — Admin CRUD areas.
  - Each entity has list, new, detail (`/[id]`), and edit (`/[id]/edit`) pages.
  - Delete buttons are extracted into small components at the route level.
- `/api/price/trend` — API route that enriches `price_monitor` rows with gram/jin/brew-unit prices.

## Shells

- `AppShell` — Top navigation (`TopNav`) + content max-width container. Used by user-facing pages.
- `AdminShell` — Sidebar + header layout. Intended for admin pages (currently sidebar links point to the same admin routes; not yet fully adopted across all admin pages).

# Database schema (Supabase / Postgres)

Tables (from `src/lib/supabase/database.types.ts` and migrations):

- `brand` — `id`, `name`, `created_at`
- `series` — `id`, `brand_id`, `name`, `year`, `origin`, `gram_per_piece`, `piece_count`, `list_price`, `is_tracked`, `created_at`
- `sku` — `id`, `kind` (`"tea"` | `"bundle"`), `name`, `code` (unique), `list_price`, `series_id`, `aroma_id`, `created_at`
- `bundle` — `sku_id` (one-to-one with `sku`)
- `bundle_item` — `bundle_sku_id`, `tea_sku_id`, `piece_count`, `gram_per_piece`
- `price_monitor` — `id`, `sku_id`, `total_price`, `recorded_at`
- `tea_class` — `id`, `name`, `level`, `parent_id` (self-referential tree)
- `series_aroma` — join table `series_id` ↔ `aroma_id` (`tea_class.id`)
- View `tea_class_tree` — convenience view flattening category/variety/aroma.

Migrations are in `supabase/migrations/`. The most recent ones adjust `series` spec columns, add tracking flags, and introduce SKU codes + aroma linkage.

# Development conventions

- Keep data fetching in Server Components when possible. Use `export const dynamic = "force-dynamic"` on pages that must not be cached.
- Client Components should import the browser Supabase client from `@/lib/supabase/client`.
- Forms use controlled inputs with local `useState` for `name`, `email`, `password`, etc., plus `saving`/`error` states.
- Navigation uses `next/navigation` (`useRouter`, `usePathname`) in Client Components and `Link` everywhere.
- Icons come from `lucide-react`.
- No global state management library is used; state is local or comes directly from Server Component props/queries.

# Testing strategy

No automated tests are present. If adding tests, prefer a framework that integrates cleanly with Next.js App Router (e.g., Vitest + `@testing-library/react`). Tests should live alongside the code they cover or under `src/__tests__/`.

# Deployment

- **Vercel** is the intended deployment target (project is a standard Next.js app with Supabase).
- Environment variables required:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Production build is a standard `next build` → `next start` flow.
- The `marketing` page is public and can be crawled; all other routes are protected by middleware.

# Security considerations

- All non-public routes are behind Supabase Auth middleware.
- Database access is restricted by Supabase RLS; the project relies on the Supabase anon key scoped to RLS policies.
- No secrets are hardcoded; Supabase credentials must be provided via environment variables.
- Input validation on forms is minimal (required fields, type="email", minLength for passwords). Server-side errors from Supabase are surfaced to users; there is no additional sanitization layer.
