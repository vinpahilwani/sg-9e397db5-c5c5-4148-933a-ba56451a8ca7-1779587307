-- Add city and state columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS state TEXT;

COMMENT ON COLUMN profiles.city IS 'User city for billing/shipping';
COMMENT ON COLUMN profiles.state IS 'User state for GST calculation';