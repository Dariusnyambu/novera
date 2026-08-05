# Novera

Modern fashion & footwear e-commerce platform for a Kenyan clothing/footwear
business. React + Vite + Tailwind v4 on the front end, Supabase for auth,
database, and file storage.

## Quick start

```bash
npm install
cp .env.example .env   # then fill in your Supabase project URL + anon key
npm run dev
```

Without Supabase configured, the storefront and admin dashboard still render
using sample data (see `src/data/mock.js`) so you can review the design and
flows immediately. Nothing writes anywhere until Supabase is connected.

## Setting up Supabase

1. Create a project at supabase.com.
2. Open the SQL editor and run `supabase/schema.sql` — it creates every
   table (products, categories, orders, reviews, banners, subscribers,
   delivery areas, admins) plus baseline row-level-security policies.
   **If you already ran an earlier version of this schema**, instead run
   `supabase/migrations/002_admin_access.sql` — it's safe to re-run and
   just adds the admin read/write policies (see "Why the dashboard
   couldn't save or show data" below).
3. Create a public storage bucket named `product-images` (Storage → New
   bucket → toggle "Public"). Then run
   `supabase/migrations/004_storage_policies.sql` — Storage has its own
   RLS on `storage.objects`, completely separate from the policies on
   your database tables, so uploads need their own grant.
4. Run `supabase/migrations/003_seed_categories.sql` — the original
   schema created the `categories` table but never put anything in it, so
   the admin's category dropdown had nothing to select. Safe to re-run.
5. Copy your Project URL and anon public key into `.env`.
6. Create your admin user: sign up once through `/admin` (it'll show a
   sign-in form), then in the SQL editor run:
   ```sql
   insert into admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
   Until a matching row exists in `admins`, that account can sign in but
   sees a "no admin access" screen — `/admin` never falls open to any
   authenticated user by default.

### Why the dashboard couldn't save or show data

Two separate bugs, both fixed now:

- **Missing admin RLS policies.** Supabase blocks all reads/writes by
  default once row-level security is on, unless a policy explicitly
  allows it. The original schema only had *public* policies (read
  published products, insert an order, etc.) — nothing let the signed-in
  admin actually read or write anything, so products/orders/banners all
  silently failed or came back empty. `is_admin()` plus a per-table
  "admin full access" policy fixes this (see the migration file).
- **Field-name mismatches.** The admin product form was sending
  `category` and `images` — but the real table uses `category_id` (a
  foreign key to `categories`) and images live in a separate
  `product_images` table. Banners were sent as `ctaText`/`ctaLink`
  instead of the actual `cta_text`/`cta_link` columns. Both are corrected
  now — `src/lib/adminApi.js` has `saveProductWithImages()` and
  `listProductsWithImages()` that handle the join properly, and the
  banner form maps field names on the way in and out.
- **Products not listing after saving.** The original product list query
  used a PostgREST embed (`products(*, product_images(*), categories(name))`)
  to fetch related images and category names in one call. Embeds depend
  on PostgREST having already detected the foreign keys in its schema
  cache, which can lag behind a fresh migration and fail the whole query
  silently. `listProductsWithImages()` now runs two plain queries
  (products, product_images) and merges them in JS instead — slower, but
  it can't fail from a stale schema cache. Category names are resolved
  client-side from the categories list for the same reason.
- **Empty category dropdown.** The schema created the `categories` table
  but never seeded it, so there was nothing to assign a product to. Run
  `supabase/migrations/003_seed_categories.sql` to add the six categories
  from the spec (Women, Men, Kids, Babies, Shoes, Accessories).
- **"new row violates row-level security policy" on image upload.**
  Supabase Storage has its own RLS on `storage.objects`, entirely separate
  from the RLS on your database tables — granting admin access to
  `products`/`orders`/etc doesn't touch uploads. Run
  `supabase/migrations/004_storage_policies.sql` (after the
  `product-images` bucket exists) to grant admins insert/update/delete and
  the public read access.
- **Products added in admin never showed up on the storefront.** The
  Home, Shop, and Product Detail pages were still hard-wired to the
  sample data in `src/data/mock.js` — nothing on the customer-facing
  side ever queried Supabase. `src/lib/catalog.js` (`useCatalog()`) now
  fetches real published products + active categories and normalizes them
  to the same shape the UI already expected, so every storefront page
  uses live data once Supabase is connected. Category thumbnails on the
  homepage now show the primary image of the most recently added product
  in that category, instead of a fixed image — add a product, its
  category tile updates automatically.
- **Categories created in admin need a slug.** Storefront matching
  (which category a product belongs to, `/shop?category=...` links) is
  slug-based. The admin Categories page now generates one automatically
  from the name when you add a category — if you added any categories
  before this fix, open them and re-save, or just delete and re-add them.
- **Products saved in the admin but invisible on the storefront.** Home,
  Shop, and Product Detail were still hardcoded to `src/data/mock.js` —
  the admin dashboard was wired to Supabase, but the public-facing pages
  never were. `src/lib/catalog.js` now fetches real published products +
  active categories for the storefront (falling back to the sample
  catalog only if Supabase isn't configured or a query errors), and
  Home/Shop/ProductDetail/Wishlist all use it.

## What's implemented

**Storefront:** home (customizable hero slider, categories, featured/new/
offer rails), shop with filters + sorting, product detail (variants,
gallery, WhatsApp order message generator, related products), cart,
wishlist, checkout, order confirmation, customer accounts.

**Admin dashboard** (`/admin`, auth-gated): overview stats, products
(create/edit/delete, images, pricing, variants, badges), categories, orders
(status pipeline, click a row to expand full product/delivery details),
banners/hero slider (add, edit, live WYSIWYG preview while customizing),
store settings (WhatsApp number, delivery threshold, branding — nothing
hardcoded), subscribers (search + CSV export), reviews (approve/reject).

**Cart & wishlist** persist locally per device via `zustand` + localStorage
and are keyed by product + size + color, so the same item in different
variants stacks as separate lines.

**Storefront ↔ database:** Home, Shop, Product Detail, and Wishlist all
read live published products/categories via `src/lib/catalog.js`
(`useCatalog()`), falling back to sample data only when Supabase isn't
configured or a query errors. Category tiles on the homepage and shop
sidebar show the primary image of whichever product was most recently
listed in that category — not a fixed category photo — so they stay
current as you add stock. Category links/filters use the category
**slug** throughout (not the database id), since that's what's stored on
each product; keep that in mind if you extend the filtering logic.

## Known gaps / next steps

This is a strong foundation, not a finished store. Before going live:

- **M-Pesa / payments** — checkout currently records orders as `unpaid`
  and hands off to WhatsApp for confirmation. Swap in Daraja (M-Pesa) or
  another gateway when ready; `src/lib/ordersApi.js` is the integration
  point.
- **SEO fields** — the schema has `seo_title` / `seo_description` /
  `seo_keywords` columns per product, but the admin product form doesn't
  expose them yet, and there's no sitemap/robots.txt generation.
- **Variant-level inventory** — `product_variants` table exists in the
  schema for per-size/color stock, but the UI currently tracks stock at
  the product level only.
- **Delivery areas** — `delivery_areas` table exists; checkout currently
  uses a single flat fee + free-delivery threshold from Settings rather
  than per-county pricing.
- **Scheduled banners** — `starts_at`/`ends_at` columns exist but aren't
  enforced yet; banners are just active/inactive today.
- Customer order history (`/account`) doesn't yet query real orders.

## Deployment

`npm run build` outputs a static `dist/` folder — deploy that anywhere
that serves static files. One thing every static host needs to be told
explicitly: this is a single-page app, so a direct visit (or refresh) of
`yourdomain.com/admin` has to be served `index.html` and let React Router
take over client-side — otherwise the host's server looks for a literal
`/admin` file, doesn't find one, and returns a 404. This repo includes
the config for the common options, already picked up automatically:

- **Vercel** — `vercel.json` (rewrites everything to `index.html`)
- **Netlify** — `netlify.toml` and `public/_redirects` (either works)
- **cPanel / shared Apache hosting** (typical for `.co.ke` domains) —
  `public/.htaccess`, which ends up at the root of `dist/` after build

If you're deploying somewhere else (a VPS with nginx, Cloudflare Pages,
etc.), the same idea applies — the host just needs an equivalent
"serve index.html for unknown paths" rule.

## Structure

```
src/
  components/       shared UI (Navbar, Footer, ProductCard, HeroSlider…)
  components/admin/ admin-only shared UI
  pages/            storefront pages
  pages/admin/      admin dashboard pages
  lib/              supabase client + API helpers (adminApi, ordersApi…)
  store/            zustand stores (cart, wishlist)
  data/mock.js       sample catalog used before Supabase is connected
supabase/schema.sql  full database schema + RLS policies
```
