-- Fix organization_roles RLS policy to allow System Admins to view all roles

-- Drop the existing SELECT policy
DROP POLICY IF EXISTS "Users can view their organization roles" ON organization_roles;

-- Create new policy that includes System Admins
CREATE POLICY "Users can view organization roles"
ON organization_roles
FOR SELECT
TO authenticated
USING (
  -- System admins can view all organization roles
  is_system_admin(auth.uid())
  OR
  -- Regular users can view their organization's roles
  organization_id IN (
    SELECT organization_id 
    FROM profiles 
    WHERE user_id = auth.uid()
  )
);