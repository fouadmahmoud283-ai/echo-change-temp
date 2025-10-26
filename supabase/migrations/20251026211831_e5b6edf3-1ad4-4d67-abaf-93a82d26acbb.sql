-- Fix user_roles RLS policy for Organization Admin visibility

-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Users can view roles in their org" ON user_roles;

-- Create new policy that allows users to view roles of other users in the same organization
CREATE POLICY "Users can view roles in same organization"
ON user_roles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM profiles p_viewer
    INNER JOIN profiles p_target ON p_viewer.organization_id = p_target.organization_id
    INNER JOIN organization_roles or_role ON or_role.id = user_roles.role_id
    WHERE p_viewer.user_id = auth.uid()
      AND p_target.user_id = user_roles.user_id
      AND or_role.organization_id = p_viewer.organization_id
  )
);