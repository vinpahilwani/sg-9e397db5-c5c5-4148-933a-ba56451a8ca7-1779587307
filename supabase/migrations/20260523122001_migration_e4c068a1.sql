-- Add user_email column to transactions table
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS user_email TEXT;

COMMENT ON COLUMN transactions.user_email IS 'User email stored at transaction time for admin viewing';