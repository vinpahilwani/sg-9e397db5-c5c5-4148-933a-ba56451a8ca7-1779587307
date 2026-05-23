-- Add mobile_number to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mobile_number TEXT;

COMMENT ON COLUMN profiles.mobile_number IS 'User mobile number for contact';