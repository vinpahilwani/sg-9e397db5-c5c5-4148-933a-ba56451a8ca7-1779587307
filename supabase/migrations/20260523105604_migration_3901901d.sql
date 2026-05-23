-- Add price field to tools table
ALTER TABLE tools ADD COLUMN IF NOT EXISTS price numeric(10,2) DEFAULT 0;

-- Update sample tools with prices
UPDATE tools SET price = 4999.00 WHERE code = 'ca-tax-calc';
UPDATE tools SET price = 5999.00 WHERE code = 'gst-return-gen';
UPDATE tools SET price = 7999.00 WHERE code = 'hospital-billing';
UPDATE tools SET price = 6999.00 WHERE code = 'medical-inventory';
UPDATE tools SET price = 5999.00 WHERE code = 'hotel-booking';
UPDATE tools SET price = 4999.00 WHERE code = 'nri-tax-filing';
UPDATE tools SET price = 0 WHERE code = 'free-gst-calc';

-- Verify structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'tools' AND column_name IN ('code', 'name', 'price', 'is_active', 'is_free')
ORDER BY ordinal_position;