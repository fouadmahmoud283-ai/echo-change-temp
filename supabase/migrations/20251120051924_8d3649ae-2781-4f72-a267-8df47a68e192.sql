-- Create well-being frameworks table
CREATE TABLE IF NOT EXISTS public.wellbeing_frameworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  framework_type TEXT NOT NULL CHECK (framework_type IN ('oecd_better_life', 'who5', 'custom')),
  dimensions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create well-being indicators table
CREATE TABLE IF NOT EXISTS public.wellbeing_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  intervention_id UUID REFERENCES public.cea_interventions(id) ON DELETE CASCADE,
  framework_id UUID REFERENCES public.wellbeing_frameworks(id) ON DELETE SET NULL,
  dimension TEXT NOT NULL,
  indicator_name TEXT NOT NULL,
  description TEXT,
  measurement_scale TEXT DEFAULT '0-10',
  target_value NUMERIC,
  unit TEXT DEFAULT 'score',
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create well-being measurements table
CREATE TABLE IF NOT EXISTS public.wellbeing_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  indicator_id UUID NOT NULL REFERENCES public.wellbeing_indicators(id) ON DELETE CASCADE,
  beneficiary_id UUID REFERENCES public.beneficiaries(id) ON DELETE CASCADE,
  measured_value NUMERIC NOT NULL,
  measurement_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  notes TEXT,
  measured_by UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.wellbeing_frameworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellbeing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellbeing_measurements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wellbeing_frameworks
CREATE POLICY "Authenticated users can view wellbeing frameworks"
  ON public.wellbeing_frameworks FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage wellbeing frameworks"
  ON public.wellbeing_frameworks FOR ALL
  USING (auth.role() = 'authenticated');

-- RLS Policies for wellbeing_indicators
CREATE POLICY "Authenticated users can view wellbeing indicators"
  ON public.wellbeing_indicators FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert wellbeing indicators"
  ON public.wellbeing_indicators FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update wellbeing indicators"
  ON public.wellbeing_indicators FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete wellbeing indicators"
  ON public.wellbeing_indicators FOR DELETE
  USING (auth.role() = 'authenticated');

-- RLS Policies for wellbeing_measurements
CREATE POLICY "Authenticated users can view wellbeing measurements"
  ON public.wellbeing_measurements FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert wellbeing measurements"
  ON public.wellbeing_measurements FOR INSERT
  WITH CHECK (auth.uid() = measured_by);

CREATE POLICY "Authenticated users can update wellbeing measurements"
  ON public.wellbeing_measurements FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete wellbeing measurements"
  ON public.wellbeing_measurements FOR DELETE
  USING (auth.role() = 'authenticated');

-- Create indexes for performance
CREATE INDEX idx_wellbeing_indicators_project ON public.wellbeing_indicators(project_id);
CREATE INDEX idx_wellbeing_indicators_intervention ON public.wellbeing_indicators(intervention_id);
CREATE INDEX idx_wellbeing_indicators_framework ON public.wellbeing_indicators(framework_id);
CREATE INDEX idx_wellbeing_measurements_indicator ON public.wellbeing_measurements(indicator_id);
CREATE INDEX idx_wellbeing_measurements_date ON public.wellbeing_measurements(measurement_date);

-- Insert OECD Better Life Index framework
INSERT INTO public.wellbeing_frameworks (name, description, framework_type, dimensions) VALUES
('OECD Better Life Index', 'The OECD Better Life Index measures well-being across 11 dimensions', 'oecd_better_life', 
'[
  {"name": "Housing", "description": "Quality of housing and living conditions", "weight": 1},
  {"name": "Income", "description": "Household income and financial wealth", "weight": 1},
  {"name": "Jobs", "description": "Employment opportunities and quality", "weight": 1},
  {"name": "Community", "description": "Social connections and support networks", "weight": 1},
  {"name": "Education", "description": "Access to quality education", "weight": 1},
  {"name": "Environment", "description": "Environmental quality and pollution", "weight": 1},
  {"name": "Civic Engagement", "description": "Political participation and governance", "weight": 1},
  {"name": "Health", "description": "Physical and mental health status", "weight": 1},
  {"name": "Life Satisfaction", "description": "Overall life satisfaction", "weight": 1},
  {"name": "Safety", "description": "Personal security and crime rates", "weight": 1},
  {"name": "Work-Life Balance", "description": "Balance between work and personal life", "weight": 1}
]'::jsonb);

-- Insert WHO-5 Well-being Index framework
INSERT INTO public.wellbeing_frameworks (name, description, framework_type, dimensions) VALUES
('WHO-5 Well-being Index', 'WHO Five Well-Being Index measures psychological well-being', 'who5',
'[
  {"name": "Cheerful and in good spirits", "description": "Feeling cheerful and in good spirits", "weight": 1},
  {"name": "Calm and relaxed", "description": "Feeling calm and relaxed", "weight": 1},
  {"name": "Active and vigorous", "description": "Feeling active and vigorous", "weight": 1},
  {"name": "Fresh and rested", "description": "Waking up feeling fresh and rested", "weight": 1},
  {"name": "Interesting daily life", "description": "Daily life filled with things of interest", "weight": 1}
]'::jsonb);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_wellbeing_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_wellbeing_frameworks_updated_at
  BEFORE UPDATE ON public.wellbeing_frameworks
  FOR EACH ROW EXECUTE FUNCTION update_wellbeing_updated_at();

CREATE TRIGGER update_wellbeing_indicators_updated_at
  BEFORE UPDATE ON public.wellbeing_indicators
  FOR EACH ROW EXECUTE FUNCTION update_wellbeing_updated_at();