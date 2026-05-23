-- Drop existing broken policies
DROP POLICY IF EXISTS "users_create_transactions" ON transactions;
DROP POLICY IF EXISTS "users_view_own_transactions" ON transactions;
DROP POLICY IF EXISTS "admins_view_all_transactions" ON transactions;
DROP POLICY IF EXISTS "admins_update_transactions" ON transactions;

-- Recreate policies using auth.email() and profiles table
CREATE POLICY "users_create_transactions" ON transactions
  FOR INSERT
  TO public
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_view_own_transactions" ON transactions
  FOR SELECT
  TO public
  USING (auth.uid() = user_id);

CREATE POLICY "admins_view_all_transactions" ON transactions
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
    )
  );

CREATE POLICY "admins_update_transactions" ON transactions
  FOR UPDATE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.email()
    )
  );

COMMENT ON POLICY "users_create_transactions" ON transactions IS 'Users can create their own transactions';
COMMENT ON POLICY "users_view_own_transactions" ON transactions IS 'Users can view their own transactions';
COMMENT ON POLICY "admins_view_all_transactions" ON transactions IS 'Admins can view all transactions';
COMMENT ON POLICY "admins_update_transactions" ON transactions IS 'Admins can approve/reject transactions';