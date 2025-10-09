-- Fix infinite recursion in user_roles RLS policies
-- Drop existing problematic policies
DROP POLICY IF EXISTS "Org admins can manage user roles" ON user_roles;
DROP POLICY IF EXISTS "Users can view user roles in their organization" ON user_roles;

-- Recreate policies using the security definer function to prevent recursion
CREATE POLICY "Org admins can manage user roles"
ON user_roles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.user_id = auth.uid()
    AND is_org_admin(auth.uid(), p.organization_id)
  )
);

CREATE POLICY "Users can view roles in their org"
ON user_roles
FOR SELECT
TO authenticated
USING (
  role_id IN (
    SELECT or_role.id
    FROM organization_roles or_role
    JOIN profiles p ON or_role.organization_id = p.organization_id
    WHERE p.user_id = auth.uid()
  )
);