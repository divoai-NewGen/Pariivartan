-- Run once on an existing Supabase project to support Excel Item Code / SKU search & sync
alter table public.products
  add column if not exists item_code text unique;
