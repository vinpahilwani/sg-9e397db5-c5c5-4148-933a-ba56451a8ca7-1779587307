-- Fix 1: Make category column nullable in tools table since we use tool_categories now
ALTER TABLE tools ALTER COLUMN category DROP NOT NULL;

-- Fix 2: Create tools_catalog table for purchase flow
CREATE TABLE IF NOT EXISTS tools_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price_excl_gst NUMERIC(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE tools_catalog ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "public_read_catalog" ON tools_catalog FOR SELECT USING (is_active = true);
CREATE POLICY "admin_manage_catalog" ON tools_catalog FOR ALL USING (auth.uid() IS NOT NULL);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_catalog_code ON tools_catalog(code);
CREATE INDEX IF NOT EXISTS idx_catalog_active ON tools_catalog(is_active);

-- Verify schema
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name IN ('tools', 'tools_catalog')
ORDER BY table_name, ordinal_position;