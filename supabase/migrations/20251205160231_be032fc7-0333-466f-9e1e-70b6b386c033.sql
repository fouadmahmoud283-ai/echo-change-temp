-- Add status and favorites fields to saved_reports
ALTER TABLE public.saved_reports
ADD COLUMN IF NOT EXISTS status text DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'approved', 'published')),
ADD COLUMN IF NOT EXISTS is_favorite boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS approved_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS published_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS version integer DEFAULT 1;

-- Create report_shares table for public sharing
CREATE TABLE IF NOT EXISTS public.report_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.saved_reports(id) ON DELETE CASCADE,
  share_token text UNIQUE NOT NULL,
  share_type text NOT NULL DEFAULT 'public' CHECK (share_type IN ('public', 'password_protected', 'email_restricted')),
  password_hash text,
  allowed_emails text[],
  expires_at timestamp with time zone,
  view_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create report_share_views table for analytics
CREATE TABLE IF NOT EXISTS public.report_share_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_id uuid NOT NULL REFERENCES public.report_shares(id) ON DELETE CASCADE,
  viewed_at timestamp with time zone DEFAULT now(),
  viewer_ip inet,
  viewer_email text,
  user_agent text,
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Enable RLS on new tables
ALTER TABLE public.report_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_share_views ENABLE ROW LEVEL SECURITY;

-- RLS policies for report_shares
CREATE POLICY "Users can view their own shares" ON public.report_shares
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can create shares for their reports" ON public.report_shares
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND
    EXISTS (SELECT 1 FROM public.saved_reports sr WHERE sr.id = report_id AND sr.created_by = auth.uid())
  );

CREATE POLICY "Users can update their own shares" ON public.report_shares
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own shares" ON public.report_shares
  FOR DELETE USING (auth.uid() = created_by);

-- Public access policy for viewing shared reports by token (used by edge function)
CREATE POLICY "Public can view active shares by token" ON public.report_shares
  FOR SELECT USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

-- RLS policies for report_share_views
CREATE POLICY "Share creators can view analytics" ON public.report_share_views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.report_shares rs 
      WHERE rs.id = share_id AND rs.created_by = auth.uid()
    )
  );

CREATE POLICY "System can insert view records" ON public.report_share_views
  FOR INSERT WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_report_shares_token ON public.report_shares(share_token);
CREATE INDEX IF NOT EXISTS idx_report_shares_report_id ON public.report_shares(report_id);
CREATE INDEX IF NOT EXISTS idx_report_share_views_share_id ON public.report_share_views(share_id);
CREATE INDEX IF NOT EXISTS idx_saved_reports_status ON public.saved_reports(status);
CREATE INDEX IF NOT EXISTS idx_saved_reports_is_favorite ON public.saved_reports(is_favorite);

-- Update trigger for report_shares
CREATE OR REPLACE FUNCTION public.update_report_shares_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_report_shares_updated_at
  BEFORE UPDATE ON public.report_shares
  FOR EACH ROW
  EXECUTE FUNCTION public.update_report_shares_updated_at();