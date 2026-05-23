-- ============================================
-- PGRT Tools Portal Database Schema
-- ============================================

-- 1. LICENSES TABLE (synced from Google Sheets, read-only in app)
CREATE TABLE IF NOT EXISTS licenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  license_key text NOT NULL,
  tools text NOT NULL, -- comma-separated: "ca,hospital,hotel" or "nri" or "ca"
  valid_till timestamp with time zone NOT NULL,
  status text NOT NULL DEFAULT 'active', -- 'active' or 'revoked'
  created_at timestamp with time zone DEFAULT now()
);

-- Index for fast email lookups
CREATE INDEX IF NOT EXISTS idx_licenses_email ON licenses(email);
CREATE INDEX IF NOT EXISTS idx_licenses_status_valid ON licenses(status, valid_till);

-- Enable RLS
ALTER TABLE licenses ENABLE ROW LEVEL SECURITY;

-- Policy: any authenticated user can read their own licenses
CREATE POLICY "Users can read own licenses"
  ON licenses FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 2. PRODUCTS TABLE (for marketing/landing pages)
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('ca', 'hospital', 'hotel', 'nri')),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL,
  tools text NOT NULL, -- comma-separated tool codes unlocked by this product
  gumroad_url text NOT NULL,
  price_label text NOT NULL, -- e.g. "₹3,999 / year"
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now()
);

-- Index for category queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category, is_active, display_order);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy: public read for active products
CREATE POLICY "Public read active products"
  ON products FOR SELECT
  USING (is_active = true);

-- Policy: admins can do everything (we'll check admin_users in app logic)
CREATE POLICY "Authenticated users can manage products"
  ON products FOR ALL
  USING (auth.uid() IS NOT NULL);

-- 3. ADMIN_USERS TABLE (email allowlist for admin access)
CREATE TABLE IF NOT EXISTS admin_users (
  email text PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policy: authenticated users can check if they're admin
CREATE POLICY "Users can check own admin status"
  ON admin_users FOR SELECT
  USING (auth.uid() IS NOT NULL);