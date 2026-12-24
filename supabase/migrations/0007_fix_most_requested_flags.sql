-- ============================================================================
-- Metro El Faisal — Phase 2C
-- Migration 0007: Correct most-requested classification to match source
--
-- The initial product import (0006) marked two products
-- (p18 chicken-frozen, p33 koshari) as is_most_requested = true, but neither
-- appears in the source list data/most-requested.ts (21 IDs). This migration
-- aligns the database with the source exactly.
--
-- The 0006 seed file has also been corrected at the source so that a fresh
-- replay of the whole history produces the same final state. This 0007 is
-- idempotent: it only clears the flag on the two rows and re-running it is a
-- no-op once they are already false.
--
-- Result: exactly the 21 products from data/most-requested.ts have
-- is_most_requested = true.
-- ============================================================================

update public.products
   set is_most_requested = false
 where id in ('p18','p33')
   and is_most_requested = true;
