-- Add html_file_url column to tools table
ALTER TABLE tools ADD COLUMN IF NOT EXISTS html_file_url TEXT;

-- Create storage bucket for tool HTML files if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('tool-files', 'tool-files', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Authenticated users can upload tool files" ON storage.objects;
DROP POLICY IF EXISTS "Public read access to tool files" ON storage.objects;

-- Create storage policy to allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload tool files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'tool-files');

-- Create storage policy to allow public read access
CREATE POLICY "Public read access to tool files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'tool-files');

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'tools' AND column_name = 'html_file_url';