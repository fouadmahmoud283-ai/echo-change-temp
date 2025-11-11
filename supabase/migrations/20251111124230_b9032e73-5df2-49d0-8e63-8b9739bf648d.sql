-- Create CEA (Cost Effectiveness Analysis) tables

-- Table: cea_interventions
CREATE TABLE public.cea_interventions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_ar TEXT,
  description TEXT,
  description_ar TEXT,
  intervention_type TEXT NOT NULL CHECK (intervention_type IN ('program', 'service', 'activity', 'policy')),
  target_population INTEGER,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed')),
  start_date DATE,
  end_date DATE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table: cea_intervention_costs
CREATE TABLE public.cea_intervention_costs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  intervention_id UUID NOT NULL REFERENCES public.cea_interventions(id) ON DELETE CASCADE,
  linked_expense_id UUID REFERENCES public.financial_expenses(id) ON DELETE SET NULL,
  cost_category TEXT NOT NULL CHECK (cost_category IN ('direct', 'indirect', 'capital', 'operating')),
  amount NUMERIC NOT NULL,
  time_period TEXT NOT NULL DEFAULT 'one-time' CHECK (time_period IN ('one-time', 'monthly', 'annual')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table: cea_intervention_outcomes
CREATE TABLE public.cea_intervention_outcomes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  intervention_id UUID NOT NULL REFERENCES public.cea_interventions(id) ON DELETE CASCADE,
  linked_indicator_id UUID REFERENCES public.indicators(id) ON DELETE SET NULL,
  outcome_type TEXT NOT NULL CHECK (outcome_type IN ('health', 'education', 'economic', 'social', 'other')),
  outcome_measure TEXT NOT NULL,
  baseline_value NUMERIC,
  target_value NUMERIC,
  actual_value NUMERIC,
  unit TEXT NOT NULL,
  measurement_date DATE,
  data_source TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table: cea_analyses
CREATE TABLE public.cea_analyses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  analysis_name TEXT NOT NULL,
  analysis_type TEXT NOT NULL CHECK (analysis_type IN ('single', 'comparative', 'incremental')),
  intervention_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  time_horizon TEXT NOT NULL DEFAULT '1_year' CHECK (time_horizon IN ('1_year', '5_years', 'lifetime')),
  discount_rate NUMERIC DEFAULT 0.03,
  perspective TEXT NOT NULL DEFAULT 'organizational' CHECK (perspective IN ('societal', 'healthcare', 'organizational')),
  results JSONB DEFAULT '{}'::jsonb,
  sensitivity_analysis JSONB DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table: cea_comparisons
CREATE TABLE public.cea_comparisons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  analysis_id UUID NOT NULL REFERENCES public.cea_analyses(id) ON DELETE CASCADE,
  intervention_a_id UUID NOT NULL REFERENCES public.cea_interventions(id) ON DELETE CASCADE,
  intervention_b_id UUID NOT NULL REFERENCES public.cea_interventions(id) ON DELETE CASCADE,
  icer NUMERIC,
  comparison_results JSONB DEFAULT '{}'::jsonb,
  recommendation TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.cea_interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cea_intervention_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cea_intervention_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cea_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cea_comparisons ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cea_interventions
CREATE POLICY "Authenticated users can view interventions"
  ON public.cea_interventions FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert interventions"
  ON public.cea_interventions FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update interventions"
  ON public.cea_interventions FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete interventions"
  ON public.cea_interventions FOR DELETE
  USING (auth.role() = 'authenticated');

-- RLS Policies for cea_intervention_costs
CREATE POLICY "Authenticated users can view costs"
  ON public.cea_intervention_costs FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage costs"
  ON public.cea_intervention_costs FOR ALL
  USING (auth.role() = 'authenticated');

-- RLS Policies for cea_intervention_outcomes
CREATE POLICY "Authenticated users can view outcomes"
  ON public.cea_intervention_outcomes FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage outcomes"
  ON public.cea_intervention_outcomes FOR ALL
  USING (auth.role() = 'authenticated');

-- RLS Policies for cea_analyses
CREATE POLICY "Authenticated users can view analyses"
  ON public.cea_analyses FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert analyses"
  ON public.cea_analyses FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update analyses"
  ON public.cea_analyses FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete analyses"
  ON public.cea_analyses FOR DELETE
  USING (auth.role() = 'authenticated');

-- RLS Policies for cea_comparisons
CREATE POLICY "Authenticated users can view comparisons"
  ON public.cea_comparisons FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage comparisons"
  ON public.cea_comparisons FOR ALL
  USING (auth.role() = 'authenticated');

-- Create updated_at trigger for cea_interventions
CREATE TRIGGER update_cea_interventions_updated_at
  BEFORE UPDATE ON public.cea_interventions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create updated_at trigger for cea_intervention_outcomes
CREATE TRIGGER update_cea_intervention_outcomes_updated_at
  BEFORE UPDATE ON public.cea_intervention_outcomes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create updated_at trigger for cea_analyses
CREATE TRIGGER update_cea_analyses_updated_at
  BEFORE UPDATE ON public.cea_analyses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_cea_interventions_project_id ON public.cea_interventions(project_id);
CREATE INDEX idx_cea_intervention_costs_intervention_id ON public.cea_intervention_costs(intervention_id);
CREATE INDEX idx_cea_intervention_outcomes_intervention_id ON public.cea_intervention_outcomes(intervention_id);
CREATE INDEX idx_cea_analyses_project_id ON public.cea_analyses(project_id);
CREATE INDEX idx_cea_comparisons_analysis_id ON public.cea_comparisons(analysis_id);