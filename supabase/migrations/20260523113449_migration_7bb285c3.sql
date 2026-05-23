-- Add GST number to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS gst_number TEXT;

COMMENT ON COLUMN profiles.gst_number IS 'GST number for business purchases';

-- Add organization GST to settings table
ALTER TABLE organization_settings ADD COLUMN IF NOT EXISTS organization_gst_number TEXT;

COMMENT ON COLUMN organization_settings.organization_gst_number IS 'Organization GST number for invoices';