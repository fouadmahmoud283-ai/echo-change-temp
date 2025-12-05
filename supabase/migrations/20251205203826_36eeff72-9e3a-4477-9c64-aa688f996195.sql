-- Fix PUBLIC_DATA_EXPOSURE: projects table
-- Restrict view access to project creators, team members, and organization members
DROP POLICY IF EXISTS "Authenticated users can view projects" ON projects;

CREATE POLICY "Users can view authorized projects" 
ON projects 
FOR SELECT 
USING (
  auth.uid() = created_by OR
  EXISTS (
    SELECT 1 FROM project_team 
    WHERE project_team.project_id = projects.id 
    AND project_team.user_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM profiles p1, profiles p2 
    WHERE p1.user_id = auth.uid() 
    AND p2.user_id = projects.created_by 
    AND p1.organization_id = p2.organization_id 
    AND p1.organization_id IS NOT NULL
  ) OR
  is_system_admin(auth.uid())
);