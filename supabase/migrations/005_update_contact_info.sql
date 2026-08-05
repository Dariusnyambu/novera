-- Run this in your Supabase SQL editor. Updates the contact number in the
-- already-existing store_settings row (changing the code defaults alone
-- doesn't touch data already saved in the database).
--
-- Equivalent to pasting the same number into Admin → Settings →
-- WhatsApp number / Contact phone — this just does it directly via SQL.

update store_settings
set
  whatsapp_number = '254708039015',
  contact_phone = '+254 708 039 015'
where id = 1;
