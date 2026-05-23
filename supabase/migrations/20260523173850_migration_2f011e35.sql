-- Fix the circular RLS dependency blocking login
DROP POLICY IF EXISTS "admins_read_admin_list" ON admin_users;

CREATE POLICY "authenticated_can_check_admin_status" 
ON admin_users 
FOR SELECT 
TO authenticated
USING (true);

COMMENT ON POLICY "authenticated_can_check_admin_status" ON admin_users IS 
'Allow any authenticated user to check admin status - safe because it only reveals user IDs, no sensitive data';