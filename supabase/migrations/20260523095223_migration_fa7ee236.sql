-- Create organization_settings table for managing business configuration
CREATE TABLE IF NOT EXISTS organization_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name TEXT NOT NULL DEFAULT 'PGRT Tools',
  whatsapp_number TEXT,
  upi_id TEXT,
  qr_code_url TEXT,
  payment_instructions TEXT,
  support_email TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE organization_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Public read access (for displaying on frontend)
CREATE POLICY "Public can read settings"
  ON organization_settings FOR SELECT
  USING (true);

-- Policy: Only admins can update settings
CREATE POLICY "Admins can update settings"
  ON organization_settings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );

-- Insert default settings
INSERT INTO organization_settings (business_name, whatsapp_number, upi_id, payment_instructions, support_email)
VALUES (
  'PGRT Tools Portal',
  '+91 XXXXX XXXXX',
  'pgrttools@upi',
  'Please scan the QR code and send payment confirmation screenshot to our WhatsApp number.',
  'support@pgrttools.com'
) ON CONFLICT DO NOTHING;

-- Return the settings
SELECT * FROM organization_settings LIMIT 1;