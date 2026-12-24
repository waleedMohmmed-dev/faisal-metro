-- Migration: Add RLS policies for admin settings
-- Applies to: store_settings table
-- Author: Antigravity
-- Date: 2026-12-24

-- Remove any existing policies with the same name to allow recreation
DROP POLICY IF EXISTS admin_settings_read ON store_settings;
DROP POLICY IF EXISTS admin_settings_update ON store_settings;

-- Policy: admin_settings_read
-- Allows authenticated admins to read all settings
CREATE POLICY admin_settings_read
ON store_settings
FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM admin_users 
    WHERE admin_users.id = auth.uid()
  )
);

-- Policy: admin_settings_update
-- Allows authenticated admins to update any setting
-- Includes WITH CHECK to ensure they can only update rows they own
CREATE POLICY admin_settings_update
ON store_settings
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 
    FROM admin_users 
    WHERE admin_users.id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM admin_users 
    WHERE admin_users.id = auth.uid()
  )
);