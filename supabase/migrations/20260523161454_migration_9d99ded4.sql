-- Fix admin_users table structure
DROP TABLE IF EXISTS admin_users CASCADE;

CREATE TABLE admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Allow admins to read admin list
CREATE POLICY "admins_read_admin_list" ON admin_users
  FOR SELECT
  USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Allow admins to manage other admins
CREATE POLICY "admins_manage_admins" ON admin_users
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Create index
CREATE INDEX idx_admin_users_user_id ON admin_users(user_id);