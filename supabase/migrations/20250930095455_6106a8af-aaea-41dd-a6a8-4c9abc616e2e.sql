-- Add indexes for performance optimization on team and user-related tables
CREATE INDEX IF NOT EXISTS idx_profiles_organization_id ON public.profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON public.user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_organization_roles_org_id ON public.organization_roles(organization_id);
CREATE INDEX IF NOT EXISTS idx_project_team_user_id ON public.project_team(user_id);
CREATE INDEX IF NOT EXISTS idx_project_team_project_id ON public.project_team(project_id);
CREATE INDEX IF NOT EXISTS idx_project_team_role_id ON public.project_team(role_id);

-- Fix the infinite recursion issue in organization_roles RLS policies
-- Drop existing problematic policies
DROP POLICY IF EXISTS "Org admins can manage organization roles" ON public.organization_roles;
DROP POLICY IF EXISTS "Users can view their organization roles" ON public.organization_roles;

-- Create a security definer function to check if user is org admin
CREATE OR REPLACE FUNCTION public.is_org_admin(check_user_id uuid, check_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles ur
    JOIN organization_roles r ON ur.role_id = r.id
    JOIN profiles p ON ur.user_id = p.user_id
    WHERE p.user_id = check_user_id
      AND r.name = 'Org Admin'
      AND r.organization_id = check_org_id
  );
$$;

-- Recreate policies using the security definer function to avoid recursion
CREATE POLICY "Org admins can manage organization roles"
ON public.organization_roles
FOR ALL
TO authenticated
USING (public.is_org_admin(auth.uid(), organization_id));

CREATE POLICY "Users can view their organization roles"
ON public.organization_roles
FOR SELECT
TO authenticated
USING (
  organization_id IN (
    SELECT organization_id
    FROM profiles
    WHERE user_id = auth.uid()
  )
);