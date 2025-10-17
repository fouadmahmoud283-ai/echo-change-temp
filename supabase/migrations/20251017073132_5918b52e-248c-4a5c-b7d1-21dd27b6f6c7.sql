-- Create report templates table
CREATE TABLE report_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  template_type TEXT NOT NULL CHECK (template_type IN ('standard', 'donor', 'impact', 'monthly', 'quarterly', 'annual')),
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  default_filters JSONB DEFAULT '{}'::jsonb,
  is_system BOOLEAN DEFAULT false,
  organization_id UUID REFERENCES organizations(id),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create report schedules table
CREATE TABLE report_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_template_id UUID REFERENCES report_templates(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'quarterly')),
  recipients TEXT[] NOT NULL,
  next_run_date TIMESTAMP WITH TIME ZONE,
  last_run_date TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add ai_narrative field to saved_reports
ALTER TABLE saved_reports ADD COLUMN ai_narrative TEXT;

-- Enable RLS
ALTER TABLE report_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_schedules ENABLE ROW LEVEL SECURITY;

-- RLS Policies for report_templates
CREATE POLICY "Users can view system templates and org templates"
ON report_templates FOR SELECT
TO authenticated
USING (
  is_system = true 
  OR organization_id IN (
    SELECT organization_id FROM profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can create templates in their org"
ON report_templates FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = created_by
  AND organization_id IN (
    SELECT organization_id FROM profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Template creators can update their templates"
ON report_templates FOR UPDATE
TO authenticated
USING (auth.uid() = created_by AND is_system = false);

CREATE POLICY "Template creators can delete their templates"
ON report_templates FOR DELETE
TO authenticated
USING (auth.uid() = created_by AND is_system = false);

-- RLS Policies for report_schedules
CREATE POLICY "Users can view schedules in their projects"
ON report_schedules FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM projects p 
    WHERE p.id = report_schedules.project_id
  )
);

CREATE POLICY "Users can create schedules"
ON report_schedules FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Schedule creators can update their schedules"
ON report_schedules FOR UPDATE
TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Schedule creators can delete their schedules"
ON report_schedules FOR DELETE
TO authenticated
USING (auth.uid() = created_by);

-- Create indexes for performance
CREATE INDEX idx_report_templates_org ON report_templates(organization_id);
CREATE INDEX idx_report_templates_type ON report_templates(template_type);
CREATE INDEX idx_report_schedules_project ON report_schedules(project_id);
CREATE INDEX idx_report_schedules_next_run ON report_schedules(next_run_date) WHERE is_active = true;

-- Insert system templates
INSERT INTO report_templates (name, description, template_type, sections, default_filters, is_system) VALUES
('Standard Project Report', 'Comprehensive overview of project progress, impact, and financials', 'standard', 
 '["overview", "indicators", "beneficiaries", "financials", "team", "logframe"]'::jsonb,
 '{"dateRange": {"from": null, "to": null}}'::jsonb,
 true),
('Donor Report', 'Focused report for donor reporting requirements with financial emphasis', 'donor',
 '["overview", "indicators", "financials", "impact"]'::jsonb,
 '{"dateRange": {"from": null, "to": null}}'::jsonb,
 true),
('Impact Report', 'Detailed analysis of project outcomes and beneficiary impact', 'impact',
 '["overview", "indicators", "beneficiaries", "sdgs"]'::jsonb,
 '{"dateRange": {"from": null, "to": null}}'::jsonb,
 true),
('Monthly Progress Report', 'Quick monthly snapshot of key metrics and activities', 'monthly',
 '["overview", "indicators", "financials"]'::jsonb,
 '{"dateRange": {"preset": "lastMonth"}}'::jsonb,
 true),
('Quarterly Review', 'Comprehensive quarterly analysis with trends and projections', 'quarterly',
 '["overview", "indicators", "beneficiaries", "financials", "team"]'::jsonb,
 '{"dateRange": {"preset": "lastQuarter"}}'::jsonb,
 true);

-- Trigger to update updated_at
CREATE TRIGGER update_report_templates_updated_at
BEFORE UPDATE ON report_templates
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_report_schedules_updated_at
BEFORE UPDATE ON report_schedules
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();