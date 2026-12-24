-- ============================================================================
-- Metro El Faisal — Phase 3C (hardening)
-- Migration 0013: Admin-only storage access on product-images
--
-- Before this migration the write/delete policies on storage.objects were
-- granted to ANY authenticated user (the default Supabase template scopes
-- them by auth.role() = 'authenticated'). A normal signed-in customer could
-- therefore upload to, overwrite, or delete files in the public
-- `product-images` bucket.
--
-- After this migration only users present in the `admin_users` allow-list
-- (auth.uid() in admin_users) may write to, update, or delete bucket
-- objects. Public READ of the bucket stays open so the storefront and the
-- admin UI can render product images without authentication.
--
-- Note: the Supabase Storage API enforces these policies; the app-side
-- server action (uploadProductImage) performs the same authorization check
-- first. Defense in depth: even a bypass of application code cannot reach
-- the bucket.
-- ============================================================================

drop policy if exists "Authenticated Insert" on storage.objects;
drop policy if exists "Authenticated Update" on storage.objects;
drop policy if exists "Authenticated Delete" on storage.objects;

create policy admin_product_images_insert on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and auth.uid() in (select id from public.admin_users)
  );

create policy admin_product_images_update on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and auth.uid() in (select id from public.admin_users))
  with check (bucket_id = 'product-images' and auth.uid() in (select id from public.admin_users));

create policy admin_product_images_delete on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and auth.uid() in (select id from public.admin_users));

-- Public read (SELECT) policy `Public Access` is unchanged: any visitor can
-- view product images, they cannot modify them.
