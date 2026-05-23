-- Add user_gst_number to transactions table
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS user_gst_number TEXT;

COMMENT ON COLUMN transactions.user_gst_number IS 'User GST number for invoice generation';