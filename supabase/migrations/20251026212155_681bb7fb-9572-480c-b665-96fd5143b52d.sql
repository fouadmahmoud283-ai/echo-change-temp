-- Fix user_roles RLS policy to support both System Admins and Organization users

-- Drop the previous policy
DROP POLICY IF EXISTS "Users can view roles in same organization" ON user_roles;

-- Create new comprehensive policy
CREATE POLICY "Users can view organization roles"
ON user_roles
FOR SELECT
TO authenticated
USING (
  -- System admins can view all user roles
  is_system_admin(auth.uid())
  OR
  -- Regular users can view roles of users in their organization
  EXISTS (
    SELECT 1
    FROM profiles p_viewer
    INNER JOIN profiles p_target ON p_viewer.organization_id = p_target.organization_id
    INNER JOIN organization_roles or_role ON or_role.id = user_roles.role_id
    WHERE p_viewer.user_id = auth.uid()
      AND p_target.user_id = user_roles.user_id
      AND or_role.organization_id = p_viewer.organization_id
      AND p_viewer.organization_id IS NOT NULL
  )
);