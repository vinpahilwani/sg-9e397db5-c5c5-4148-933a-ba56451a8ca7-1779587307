-- Fix RLS policy to allow any authenticated user to check admin status
DROP POLICY IF EXISTS "Users can check own admin status" ON public.admin_users;
DROP POLICY IF EXISTS "Anyone can read admin status" ON public.admin_users;

CREATE POLICY "Authenticated users can read admin status" 
ON public.admin_users 
FOR SELECT 
TO authenticated 
USING (true);