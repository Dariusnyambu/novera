-- Novera database schema
-- Run this in the Supabase SQL editor (or via `supabase db push`) on a fresh project.

create extension if not exists "uuid-ossp";

-- ── Store settings (singleton row) ─────────────────────────────────────────
create table store_settings (
  id int primary key default 1,
  store_name text default 'Novera',
  logo_url text,
  whatsapp_number text default '254700000000',
  contact_phone text,
  contact_email text,
  business_location text,
  currency text default 'KSh',
  announcement_text text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  free_delivery_threshold numeric default 5000,
  updated_at timestamptz default now(),
  constraint single_row check (id = 1)
);
insert into store_settings (id) values (1);

-- ── Categories ───────────────────────────────────────────────────────────
create table categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique,
  parent_id uuid references categories(id),
  image text,
  description text,
  sort_order int default 0,
  active boolean default true,
  created_at timestamptz default now()
);

-- ── Products ─────────────────────────────────────────────────────────────
create table products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  category_id uuid references categories(id),
  price numeric not null,
  offer_price numeric,
  sku text unique,
  stock int default 0,
  description text,
  short_description text,
  sizes text[] default '{}',
  colors text[] default '{}',
  specifications jsonb default '{}',
  tags text[] default '{}',
  badges text[] default '{}', -- NEW, SALE, TRENDING, FEATURED, SOLD OUT
  published boolean default true,
  featured boolean default false,
  seo_title text,
  seo_description text,
  seo_keywords text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index on products (category_id);
create index on products using gin (tags);

create table product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  url text not null,
  is_primary boolean default false,
  sort_order int default 0
);

-- ── Variant-level inventory (optional, per size/color) ──────────────────────
create table product_variants (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  size text,
  color text,
  stock int default 0,
  sku text
);

-- ── Customers (mirrors auth.users) ──────────────────────────────────────────
create table customers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz default now()
);

create table addresses (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references customers(id) on delete cascade,
  label text,
  address text,
  county text,
  town text,
  is_default boolean default false
);

-- ── Orders ───────────────────────────────────────────────────────────────
create table orders (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references customers(id),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text,
  county text,
  town text,
  delivery_notes text,
  subtotal numeric not null,
  delivery_fee numeric default 0,
  total numeric not null,
  payment_status text default 'unpaid', -- unpaid, paid, failed
  status text default 'pending', -- pending, confirmed, processing, ready_for_delivery, out_for_delivery, delivered, cancelled
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  product_name text not null,
  size text,
  color text,
  quantity int not null,
  unit_price numeric not null
);

-- ── Wishlists ────────────────────────────────────────────────────────────
create table wishlists (
  customer_id uuid references customers(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (customer_id, product_id)
);

-- ── Reviews ──────────────────────────────────────────────────────────────
create table reviews (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  reviewer_name text not null,
  rating int check (rating between 1 and 5),
  comment text,
  approved boolean, -- null = pending, true = approved, false = rejected
  featured boolean default false,
  created_at timestamptz default now()
);

-- ── Banners / hero slider ────────────────────────────────────────────────
create table banners (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  subtitle text,
  cta_text text,
  cta_link text,
  image text,
  mobile_image text,
  active boolean default true,
  "order" int default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz default now()
);

-- ── Delivery settings ────────────────────────────────────────────────────
create table delivery_areas (
  id uuid primary key default uuid_generate_v4(),
  area_name text not null,
  fee numeric not null,
  estimated_days text,
  active boolean default true
);

-- ── Newsletter subscribers ───────────────────────────────────────────────
create table subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  status text default 'active', -- active, unsubscribed
  created_at timestamptz default now()
);

-- ── Admin access list ────────────────────────────────────────────────────
-- Add a row here (referencing a real auth.users id) for every person who
-- should be able to sign in to /admin. The app checks this table on login.
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
alter table admins enable row level security;
create policy "admins can read their own row" on admins for select using (auth.uid() = user_id);

-- ── Row Level Security ───────────────────────────────────────────────────
-- Public (anon) can read published catalog data and insert orders/reviews/
-- subscribers. The admin dashboard signs in as a real Supabase user (not a
-- service-role key), so every table it manages also needs an explicit
-- "is this user in `admins`?" policy — that's `is_admin()` below. Postgres
-- OR's together multiple permissive policies for the same action, so the
-- admin policy simply adds broader access on top of the public one; it
-- doesn't need to repeat the public condition.

create or replace function is_admin() returns boolean as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$ language sql stable security definer;

alter table products enable row level security;
alter table categories enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table banners enable row level security;
alter table reviews enable row level security;
alter table subscribers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table delivery_areas enable row level security;
alter table store_settings enable row level security;

-- Public storefront access
create policy "public read published products" on products for select using (published = true);
create policy "public read active categories" on categories for select using (active = true);
create policy "public read product images" on product_images for select using (true);
create policy "public read active banners" on banners for select using (active = true);
create policy "public read approved reviews" on reviews for select using (approved = true);
create policy "public read active delivery areas" on delivery_areas for select using (active = true);
create policy "public read store settings" on store_settings for select using (true);
create policy "public insert reviews" on reviews for insert with check (true);
create policy "public insert subscribers" on subscribers for insert with check (true);
create policy "public insert orders" on orders for insert with check (true);
create policy "public insert order items" on order_items for insert with check (true);

-- Admin dashboard access (full CRUD, gated by the `admins` table)
create policy "admin full access products" on products for all using (is_admin()) with check (is_admin());
create policy "admin full access categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin full access product_images" on product_images for all using (is_admin()) with check (is_admin());
create policy "admin full access product_variants" on product_variants for all using (is_admin()) with check (is_admin());
create policy "admin full access banners" on banners for all using (is_admin()) with check (is_admin());
create policy "admin full access reviews" on reviews for all using (is_admin()) with check (is_admin());
create policy "admin full access subscribers" on subscribers for all using (is_admin()) with check (is_admin());
create policy "admin full access orders" on orders for all using (is_admin()) with check (is_admin());
create policy "admin full access order_items" on order_items for all using (is_admin()) with check (is_admin());
create policy "admin full access delivery_areas" on delivery_areas for all using (is_admin()) with check (is_admin());
create policy "admin full access store_settings" on store_settings for all using (is_admin()) with check (is_admin());

-- Storage bucket for product images (create via Supabase dashboard or CLI):
-- supabase storage create product-images --public
--
-- Storage RLS is separate from the policies above — run
-- supabase/migrations/004_storage_policies.sql after creating the bucket.
