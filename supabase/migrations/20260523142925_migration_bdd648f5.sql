-- Fix RLS policies that incorrectly query the users table
-- Drop the problematic policies first
DROP POLICY IF EXISTS "admins_manage_subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Admins can update settings" ON organization_settings;

-- Recreate with correct auth.email() usage
CREATE POLICY "admins_manage_subscriptions" ON subscriptions
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
    )
  );

CREATE POLICY "Admins can update settings" ON organization_settings
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
    )
  );