-- Phase 1: Add deprecation comment to profiles.role column
COMMENT ON COLUMN public.profiles.role IS 'DEPRECATED: Use system_roles and organization_roles tables instead. This column is kept for backward compatibility only and should not be used for authorization.';

-- Phase 2: Add RLS policy to prevent unauthorized role updates
-- Drop existing conflicting policies that might allow role updates
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Recreate the update policy with role protection
CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- Add a separate check constraint to prevent role updates by non-admins
-- We'll use a trigger instead of WITH CHECK to allow checking OLD values
CREATE OR REPLACE FUNCTION public.prevent_role_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow role updates if user is system admin or role hasn't changed
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    IF NOT is_system_admin(auth.uid()) THEN
      RAISE EXCEPTION 'Only system administrators can change user roles. Use system_roles and organization_roles tables instead.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger to enforce role update restriction
DROP TRIGGER IF EXISTS check_role_update ON public.profiles;
CREATE TRIGGER check_role_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_update();

-- Phase 3: Add helpful function to get display role from system/org roles
CREATE OR REPLACE FUNCTION public.get_user_display_roles(check_user_id uuid)
RETURNS TABLE (
  role_type text,
  role_name text,
  role_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Get system roles
  SELECT 
    'system' as role_type,
    sr.name as role_name,
    sr.id as role_id
  FROM system_user_roles sur
  JOIN system_roles sr ON sur.system_role_id = sr.id
  WHERE sur.user_id = check_user_id
  
  UNION ALL
  
  -- Get organization roles
  SELECT 
    'organization' as role_type,
    or_role.name as role_name,
    or_role.id as role_id
  FROM user_roles ur
  JOIN organization_roles or_role ON ur.role_id = or_role.id
  WHERE ur.user_id = check_user_id;
$$;

-- Phase 4: Add index for faster permission checks
CREATE INDEX IF NOT EXISTS idx_system_user_roles_user_id ON public.system_user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

-- Phase 5: Add helpful comments on authorization approach
COMMENT ON TABLE public.system_roles IS 'System-level roles for platform-wide permissions (e.g., System Admin). Use is_system_admin() function or check permissions directly.';
COMMENT ON TABLE public.organization_roles IS 'Organization-scoped roles for organization-specific permissions (e.g., Org Admin, Project Manager). Use is_org_admin() function or check permissions directly.';
COMMENT ON TABLE public.system_user_roles IS 'Junction table assigning system roles to users. Always check roles through this table, never through profiles.role.';
COMMENT ON TABLE public.user_roles IS 'Junction table assigning organization roles to users. Always check roles through this table, never through profiles.role.';