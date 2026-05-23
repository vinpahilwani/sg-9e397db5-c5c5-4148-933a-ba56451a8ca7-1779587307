-- Create a public read policy on tools table if it doesn't exist
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_tools" ON tools;

CREATE POLICY "public_read_tools" ON tools
  FOR SELECT
  USING (true);