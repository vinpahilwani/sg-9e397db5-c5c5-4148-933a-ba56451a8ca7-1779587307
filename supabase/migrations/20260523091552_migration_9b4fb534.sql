-- Create tools table for managing individual tools in the system
CREATE TABLE IF NOT EXISTS tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL, -- e.g., 'ca', 'hospital', 'free_gst_calc'
  name TEXT NOT NULL, -- Display name, e.g., 'CA Tax Calculator'
  description TEXT,
  category TEXT NOT NULL, -- 'ca', 'hospital', 'hotel', 'nri', 'free'
  is_free BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  route TEXT NOT NULL, -- e.g., '/tools/ca', '/tools/free-gst'
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on code for fast lookups
CREATE INDEX IF NOT EXISTS idx_tools_code ON tools(code);
CREATE INDEX IF NOT EXISTS idx_tools_category ON tools(category);

-- Enable RLS
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;

-- Public read access to active tools
CREATE POLICY "Public users can view active tools"
  ON tools FOR SELECT
  USING (is_active = true);

-- Admin full access (will be enforced at application level)
CREATE POLICY "Admins can manage tools"
  ON tools FOR ALL
  USING (auth.uid() IS NOT NULL);