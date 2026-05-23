-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tool_categories junction table (many-to-many)
CREATE TABLE IF NOT EXISTS tool_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tool_id, category_id)
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tool_categories ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "public_read_categories" ON categories FOR SELECT USING (true);
CREATE POLICY "public_read_tool_categories" ON tool_categories FOR SELECT USING (true);

-- Admin write policies
CREATE POLICY "auth_insert_categories" ON categories FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_update_categories" ON categories FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "auth_delete_categories" ON categories FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "auth_insert_tool_categories" ON tool_categories FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_update_tool_categories" ON tool_categories FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "auth_delete_tool_categories" ON tool_categories FOR DELETE USING (auth.uid() IS NOT NULL);

-- Insert default categories
INSERT INTO categories (name, slug, description, display_order) VALUES
  ('CA', 'ca', 'Tools for Chartered Accountants', 1),
  ('Hospital', 'hospital', 'Tools for Hospitals', 2),
  ('Hotel', 'hotel', 'Tools for Hotels', 3),
  ('NRI', 'nri', 'Tools for NRI users', 4),
  ('All', 'all', 'General purpose tools', 5)
ON CONFLICT (slug) DO NOTHING;

-- Return result
SELECT 
  (SELECT COUNT(*) FROM categories) as categories_count,
  (SELECT COUNT(*) FROM tool_categories) as tool_categories_count;