-- Run this in your Supabase SQL editor. Safe to run even if you already
-- ran the original schema.sql — it only adds what was missing (the admin
-- read/write policies that let the dashboard actually see and save data).

create or replace function is_admin() returns boolean as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$ language sql stable security definer;

alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table delivery_areas enable row level security;
alter table store_settings enable row level security;

drop policy if exists "public read product images" on product_images;
create policy "public read product images" on product_images for select using (true);

drop policy if exists "public read active delivery areas" on delivery_areas;
create policy "public read active delivery areas" on delivery_areas for select using (active = true);

drop policy if exists "public read store settings" on store_settings;
create policy "public read store settings" on store_settings for select using (true);

drop policy if exists "admin full access products" on products;
create policy "admin full access products" on products for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access categories" on categories;
create policy "admin full access categories" on categories for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access product_images" on product_images;
create policy "admin full access product_images" on product_images for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access product_variants" on product_variants;
create policy "admin full access product_variants" on product_variants for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access banners" on banners;
create policy "admin full access banners" on banners for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access reviews" on reviews;
create policy "admin full access reviews" on reviews for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access subscribers" on subscribers;
create policy "admin full access subscribers" on subscribers for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access orders" on orders;
create policy "admin full access orders" on orders for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access order_items" on order_items;
create policy "admin full access order_items" on order_items for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access delivery_areas" on delivery_areas;
create policy "admin full access delivery_areas" on delivery_areas for all using (is_admin()) with check (is_admin());

drop policy if exists "admin full access store_settings" on store_settings;
create policy "admin full access store_settings" on store_settings for all using (is_admin()) with check (is_admin());

-- Storage RLS is separate from the policies above — run
-- supabase/migrations/004_storage_policies.sql after creating the
-- product-images bucket.
