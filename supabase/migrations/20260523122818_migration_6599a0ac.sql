-- Add transaction_id column to subscriptions table
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL;

COMMENT ON COLUMN subscriptions.transaction_id IS 'Reference to the transaction that created this subscription';