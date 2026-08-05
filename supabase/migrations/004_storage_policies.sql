-- Run this in your Supabase SQL editor. Fixes:
--   "new row violates row-level security policy" when uploading a product image.
--
-- Storage has its own RLS on the `storage.objects` table, completely
-- separate from the policies on your `products`/`orders`/etc tables — so
-- adding admin access to those didn't cover uploads. This adds it.
--
-- Prerequisite: the `product-images` bucket must already exist
-- (Storage → New bucket → name it exactly `product-images` → toggle Public).

drop policy if exists "admin upload product images" on storage.objects;
create policy "admin upload product images" on storage.objects
  for insert
  with check (bucket_id = 'product-images' and is_admin());

drop policy if exists "admin update product images" on storage.objects;
create policy "admin update product images" on storage.objects
  for update
  using (bucket_id = 'product-images' and is_admin());

drop policy if exists "admin delete product images" on storage.objects;
create policy "admin delete product images" on storage.objects
  for delete
  using (bucket_id = 'product-images' and is_admin());

drop policy if exists "public read product images bucket" on storage.objects;
create policy "public read product images bucket" on storage.objects
  for select
  using (bucket_id = 'product-images');
