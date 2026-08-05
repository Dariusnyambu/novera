-- Run this in your Supabase SQL editor. Seeds the main categories —
-- the original schema created the `categories` table but never put
-- anything in it, so the admin's category dropdown had nothing to show.
-- Safe to re-run: skips any slug that already exists.

insert into categories (name, slug, sort_order)
select v.name, v.slug, v.sort_order
from (values
  ('Women', 'women', 1),
  ('Men', 'men', 2),
  ('Kids', 'kids', 3),
  ('Babies', 'babies', 4),
  ('Shoes', 'shoes', 5),
  ('Accessories', 'accessories', 6)
) as v(name, slug, sort_order)
where not exists (select 1 from categories c where c.slug = v.slug);
