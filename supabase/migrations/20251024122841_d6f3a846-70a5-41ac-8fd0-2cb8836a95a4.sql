-- Phase 1: Add invitation tracking fields to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS invitation_expires_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS invitation_token TEXT,
ADD COLUMN IF NOT EXISTS invitation_resent_count INTEGER DEFAULT 0;

-- Create invitation history table for audit trail
CREATE TABLE IF NOT EXISTS invitation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('sent', 'resent', 'cancelled', 'accepted', 'expired')),
  performed_by UUID REFERENCES auth.users(id),
  performed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on invitation history
ALTER TABLE invitation_history ENABLE ROW LEVEL SECURITY;

-- RLS policy: Org admins can view invitation history
CREATE POLICY "Org admins can view invitation history"
ON invitation_history FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.user_id = auth.uid()
    AND is_org_admin(auth.uid(), p.organization_id)
  )
);

-- RLS policy: System can insert invitation history
CREATE POLICY "System can insert invitation history"
ON invitation_history FOR INSERT
TO authenticated
WITH CHECK (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_invitation_history_user_id ON invitation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_invitation_history_performed_by ON invitation_history(performed_by);
CREATE INDEX IF NOT EXISTS idx_profiles_invitation_expires_at ON profiles(invitation_expires_at) WHERE invitation_expires_at IS NOT NULL;