-- Drop the recursive policy that's causing the infinite loop
DROP POLICY IF EXISTS "admins_manage_admins" ON public.admin_users;

-- Also drop the duplicate SELECT policy
DROP POLICY IF EXISTS "authenticated_can_check_admin_status" ON public.admin_users;

-- Keep only the simple non-recursive SELECT policy
-- (This one already exists: "Authenticated users can read admin status")

-- For admin management (INSERT/UPDATE/DELETE), we'll rely on service role key
-- in admin API routes, not RLS policies