-- Create subscriptions table to track user access to individual tools
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  license_key TEXT, -- optional, from original purchase
  valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_till TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, tool_id)
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own subscriptions
CREATE POLICY "users_view_own_subscriptions" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Only admins can insert/update/delete subscriptions
CREATE POLICY "admins_manage_subscriptions" ON subscriptions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );

-- Add index for faster queries
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_tool_id ON subscriptions(tool_id);
CREATE INDEX idx_subscriptions_valid_till ON subscriptions(valid_till);

COMMENT ON TABLE subscriptions IS 'Tracks user access to individual tools with expiry dates';