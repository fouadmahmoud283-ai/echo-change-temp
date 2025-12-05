-- Fix PUBLIC_DATA_EXPOSURE: saved_reports table
-- Restrict access to report creators and project team members
DROP POLICY IF EXISTS "Authenticated users can view saved reports" ON saved_reports;

CREATE POLICY "Authorized users can view saved reports" 
ON saved_reports 
FOR SELECT 
USING (
  auth.uid() = created_by OR
  EXISTS (
    SELECT 1 FROM project_team 
    WHERE project_team.project_id = saved_reports.project_id 
    AND project_team.user_id = auth.uid()
  ) OR
  is_system_admin(auth.uid())
);

-- Fix PUBLIC_DATA_EXPOSURE: beneficiaries table
-- Restrict access to project creators and team members
DROP POLICY IF EXISTS "Authenticated users can view beneficiaries" ON beneficiaries;
DROP POLICY IF EXISTS "Authenticated users can manage beneficiaries" ON beneficiaries;

CREATE POLICY "Authorized users can view beneficiaries" 
ON beneficiaries 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE projects.id = beneficiaries.project_id 
    AND projects.created_by = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM project_team 
    WHERE project_team.project_id = beneficiaries.project_id 
    AND project_team.user_id = auth.uid()
  ) OR
  is_system_admin(auth.uid())
);

CREATE POLICY "Authorized users can manage beneficiaries" 
ON beneficiaries 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE projects.id = beneficiaries.project_id 
    AND projects.created_by = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM project_team 
    WHERE project_team.project_id = beneficiaries.project_id 
    AND project_team.user_id = auth.uid()
  ) OR
  is_system_admin(auth.uid())
);

-- Fix PUBLIC_DATA_EXPOSURE: survey_responses table
-- Restrict access to survey creators, submitters, and project team members
DROP POLICY IF EXISTS "Authenticated users can view survey responses" ON survey_responses;

CREATE POLICY "Authorized users can view survey responses" 
ON survey_responses 
FOR SELECT 
USING (
  auth.uid() = submitted_by OR
  EXISTS (
    SELECT 1 FROM surveys s 
    WHERE s.id = survey_responses.survey_id 
    AND s.created_by = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM surveys s 
    JOIN project_team pt ON pt.project_id = s.project_id 
    WHERE s.id = survey_responses.survey_id 
    AND pt.user_id = auth.uid()
  ) OR
  is_system_admin(auth.uid())
);