-- Create organizations table if not exists
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create organization_roles table for account-level roles
CREATE TABLE public.organization_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_roles table to assign organization roles to users
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role_id UUID REFERENCES public.organization_roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  assigned_by UUID,
  UNIQUE(user_id, role_id)
);

-- Add organization_id to existing profiles table to link users to organizations
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id),
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'invited'));

-- Enable RLS on new tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for organizations
CREATE POLICY "Users can view their organization" 
ON public.organizations 
FOR SELECT 
USING (id IN (SELECT organization_id FROM public.profiles WHERE user_id = auth.uid()));

-- RLS Policies for organization_roles
CREATE POLICY "Users can view their organization roles" 
ON public.organization_roles 
FOR SELECT 
USING (organization_id IN (SELECT organization_id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Org admins can manage organization roles" 
ON public.organization_roles 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 
    FROM public.user_roles ur 
    JOIN public.organization_roles or_admin ON ur.role_id = or_admin.id
    JOIN public.profiles p ON ur.user_id = p.user_id
    WHERE p.user_id = auth.uid() 
    AND or_admin.name = 'Org Admin'
    AND or_admin.organization_id = organization_roles.organization_id
  )
);

-- RLS Policies for user_roles
CREATE POLICY "Users can view user roles in their organization" 
ON public.user_roles 
FOR SELECT 
USING (
  role_id IN (
    SELECT or_role.id 
    FROM public.organization_roles or_role
    JOIN public.profiles p ON or_role.organization_id = p.organization_id
    WHERE p.user_id = auth.uid()
  )
);

CREATE POLICY "Org admins can manage user roles" 
ON public.user_roles 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 
    FROM public.user_roles ur 
    JOIN public.organization_roles or_admin ON ur.role_id = or_admin.id
    JOIN public.profiles p ON ur.user_id = p.user_id
    WHERE p.user_id = auth.uid() 
    AND or_admin.name = 'Org Admin'
  )
);

-- Insert demo organization
INSERT INTO public.organizations (id, name) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Demo Organization')
ON CONFLICT DO NOTHING;

-- Insert default organization roles
INSERT INTO public.organization_roles (name, permissions, organization_id) VALUES
('Org Admin', '{"manage_users": true, "manage_projects": true, "manage_reports": true, "manage_organization": true}'::jsonb, '00000000-0000-0000-0000-000000000001'),
('Finance Officer', '{"view_projects": true, "manage_budgets": true, "view_reports": true}'::jsonb, '00000000-0000-0000-0000-000000000001'),
('Monitoring Officer', '{"view_projects": true, "manage_indicators": true, "manage_reports": true, "manage_surveys": true}'::jsonb, '00000000-0000-0000-0000-000000000001'),
('Field Staff', '{"view_projects": true, "manage_beneficiaries": true, "submit_surveys": true}'::jsonb, '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- Update existing profiles to belong to demo organization
UPDATE public.profiles 
SET organization_id = '00000000-0000-0000-0000-000000000001'
WHERE organization_id IS NULL;

-- Add trigger for updated_at on organizations
CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();