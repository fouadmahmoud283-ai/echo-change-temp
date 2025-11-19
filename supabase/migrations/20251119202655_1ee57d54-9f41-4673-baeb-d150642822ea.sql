-- Create table for DALY parameters
CREATE TABLE IF NOT EXISTS cea_daly_parameters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intervention_id UUID NOT NULL REFERENCES cea_interventions(id) ON DELETE CASCADE,
  condition_name TEXT NOT NULL,
  disability_weight NUMERIC NOT NULL CHECK (disability_weight >= 0 AND disability_weight <= 1),
  age_at_onset NUMERIC NOT NULL CHECK (age_at_onset >= 0),
  duration_years NUMERIC NOT NULL CHECK (duration_years >= 0),
  incidence_rate NUMERIC,
  mortality_rate NUMERIC,
  age_weighting_enabled BOOLEAN DEFAULT false,
  discount_rate NUMERIC DEFAULT 0.03,
  life_expectancy NUMERIC DEFAULT 80,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create table for QALY parameters
CREATE TABLE IF NOT EXISTS cea_qaly_parameters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intervention_id UUID NOT NULL REFERENCES cea_interventions(id) ON DELETE CASCADE,
  health_state_name TEXT NOT NULL,
  utility_score NUMERIC NOT NULL CHECK (utility_score >= 0 AND utility_score <= 1),
  baseline_utility NUMERIC CHECK (baseline_utility >= 0 AND baseline_utility <= 1),
  duration_years NUMERIC NOT NULL CHECK (duration_years >= 0),
  population_affected INTEGER,
  measurement_method TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create table for standardized disability weights library
CREATE TABLE IF NOT EXISTS daly_disability_weights_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condition_category TEXT NOT NULL,
  condition_name TEXT NOT NULL,
  severity_level TEXT,
  disability_weight NUMERIC NOT NULL CHECK (disability_weight >= 0 AND disability_weight <= 1),
  description TEXT,
  source TEXT DEFAULT 'GBD 2019',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(condition_name, severity_level)
);

-- Create table for QALY utility weights library
CREATE TABLE IF NOT EXISTS qaly_utility_weights_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  health_state_name TEXT NOT NULL UNIQUE,
  utility_score NUMERIC NOT NULL CHECK (utility_score >= 0 AND utility_score <= 1),
  description TEXT,
  measurement_instrument TEXT,
  source TEXT DEFAULT 'EQ-5D',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE cea_daly_parameters ENABLE ROW LEVEL SECURITY;
ALTER TABLE cea_qaly_parameters ENABLE ROW LEVEL SECURITY;
ALTER TABLE daly_disability_weights_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE qaly_utility_weights_library ENABLE ROW LEVEL SECURITY;

-- RLS Policies for DALY parameters
CREATE POLICY "Authenticated users can view DALY parameters"
  ON cea_daly_parameters FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage DALY parameters"
  ON cea_daly_parameters FOR ALL
  TO authenticated
  USING (auth.role() = 'authenticated');

-- RLS Policies for QALY parameters
CREATE POLICY "Authenticated users can view QALY parameters"
  ON cea_qaly_parameters FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage QALY parameters"
  ON cea_qaly_parameters FOR ALL
  TO authenticated
  USING (auth.role() = 'authenticated');

-- RLS Policies for libraries (read-only for most users)
CREATE POLICY "Authenticated users can view disability weights library"
  ON daly_disability_weights_library FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System admins can manage disability weights library"
  ON daly_disability_weights_library FOR ALL
  TO authenticated
  USING (is_system_admin(auth.uid()));

CREATE POLICY "Authenticated users can view utility weights library"
  ON qaly_utility_weights_library FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System admins can manage utility weights library"
  ON qaly_utility_weights_library FOR ALL
  TO authenticated
  USING (is_system_admin(auth.uid()));

-- Insert standardized disability weights from GBD 2019
INSERT INTO daly_disability_weights_library (condition_category, condition_name, severity_level, disability_weight, description) VALUES
  ('Mental Health', 'Depression', 'Mild', 0.145, 'Mild depressive episode'),
  ('Mental Health', 'Depression', 'Moderate', 0.396, 'Moderate depressive episode'),
  ('Mental Health', 'Depression', 'Severe', 0.658, 'Severe depressive episode'),
  ('Infectious Disease', 'Malaria', 'Acute', 0.211, 'Acute episode of malaria'),
  ('Infectious Disease', 'Tuberculosis', 'Active', 0.333, 'Active tuberculosis'),
  ('Infectious Disease', 'HIV/AIDS', 'Symptomatic', 0.547, 'Symptomatic HIV without treatment'),
  ('Chronic Disease', 'Diabetes', 'Uncomplicated', 0.049, 'Diabetes without complications'),
  ('Chronic Disease', 'Diabetes', 'With complications', 0.180, 'Diabetes with complications'),
  ('Injury', 'Fracture', 'Long bone', 0.272, 'Fracture of long bone'),
  ('Maternal Health', 'Postpartum hemorrhage', 'Severe', 0.324, 'Severe postpartum hemorrhage'),
  ('Nutrition', 'Malnutrition', 'Moderate', 0.051, 'Moderate malnutrition'),
  ('Nutrition', 'Malnutrition', 'Severe', 0.127, 'Severe malnutrition'),
  ('Cardiovascular', 'Heart failure', 'Moderate', 0.179, 'Moderate heart failure'),
  ('Cardiovascular', 'Heart failure', 'Severe', 0.326, 'Severe heart failure'),
  ('Respiratory', 'Asthma', 'Controlled', 0.015, 'Well-controlled asthma'),
  ('Respiratory', 'Asthma', 'Partly controlled', 0.036, 'Partly controlled asthma'),
  ('Disability', 'Blindness', NULL, 0.187, 'Complete blindness'),
  ('Disability', 'Hearing loss', 'Profound', 0.033, 'Profound hearing loss'),
  ('Pain', 'Chronic pain', 'Moderate', 0.114, 'Moderate chronic pain'),
  ('Pain', 'Chronic pain', 'Severe', 0.326, 'Severe chronic pain');

-- Insert standardized QALY utility weights from EQ-5D
INSERT INTO qaly_utility_weights_library (health_state_name, utility_score, description, measurement_instrument) VALUES
  ('Perfect Health', 1.0, 'Full health with no problems', 'EQ-5D-5L'),
  ('Minor Health Problems', 0.85, 'Slight problems in mobility, self-care, or usual activities', 'EQ-5D-5L'),
  ('Moderate Health Problems', 0.65, 'Moderate problems in one or more dimensions', 'EQ-5D-5L'),
  ('Severe Health Problems', 0.35, 'Severe problems in multiple dimensions', 'EQ-5D-5L'),
  ('Depression (Mild)', 0.77, 'Mild depression health state', 'EQ-5D-5L'),
  ('Depression (Moderate)', 0.58, 'Moderate depression health state', 'EQ-5D-5L'),
  ('Depression (Severe)', 0.31, 'Severe depression health state', 'EQ-5D-5L'),
  ('Diabetes (Uncomplicated)', 0.81, 'Diabetes without complications', 'EQ-5D-5L'),
  ('Diabetes (With Complications)', 0.62, 'Diabetes with complications', 'EQ-5D-5L'),
  ('Heart Failure', 0.55, 'Chronic heart failure', 'EQ-5D-5L'),
  ('Chronic Pain', 0.50, 'Chronic pain condition', 'EQ-5D-5L'),
  ('Cancer (Remission)', 0.70, 'Cancer in remission', 'EQ-5D-5L'),
  ('Cancer (Active Treatment)', 0.45, 'Cancer during active treatment', 'EQ-5D-5L'),
  ('Stroke (Mild)', 0.65, 'Mild stroke with minor disability', 'EQ-5D-5L'),
  ('Stroke (Moderate)', 0.40, 'Moderate stroke with significant disability', 'EQ-5D-5L'),
  ('Blindness', 0.55, 'Complete vision loss', 'EQ-5D-5L'),
  ('Mobility Impairment', 0.60, 'Significant mobility limitation', 'EQ-5D-5L');

-- Create indexes for better performance
CREATE INDEX idx_daly_params_intervention ON cea_daly_parameters(intervention_id);
CREATE INDEX idx_qaly_params_intervention ON cea_qaly_parameters(intervention_id);
CREATE INDEX idx_daly_library_condition ON daly_disability_weights_library(condition_name);
CREATE INDEX idx_qaly_library_health_state ON qaly_utility_weights_library(health_state_name);