-- ============================================================================
-- Metro El Faisal — Phase 3E (order management)
-- Migration 0016: Admin RLS policies for orders & order_items
--
-- Orders and order_items previously had RLS enabled with zero policies
-- (service-role only). Adding narrow policies gated on `admin_users`
-- allows the authenticated store owner to view orders, view order-item
-- snapshots, and update order status via `createSSRClient()` + RLS, without
-- exposing service-role keys or making order data readable to anon or
-- non-admin authenticated users.
-- ============================================================================

create policy admin_orders_read on public.orders
  for select
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_orders_update on public.orders
  for update
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_order_items_read on public.order_items
  for select
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()));
