-- Insert CEA Demo Data for Rural Healthcare Project

-- Insert 4 CEA Interventions
INSERT INTO cea_interventions (id, project_id, name, name_ar, description, description_ar, intervention_type, status, target_population, start_date, end_date, created_by) VALUES
('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Telemedicine Platform', 'منصة الرعاية الصحية عن بعد', 'Digital telehealth consultations for rural communities', 'استشارات رقمية للرعاية الصحية عن بعد للمجتمعات الريفية', 'service', 'active', 5000, '2024-01-01', '2025-12-31', 'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe'),
('22222222-2222-2222-2222-222222222221', '22222222-2222-2222-2222-222222222222', 'Mobile Health Clinics', 'العيادات الصحية المتنقلة', 'Mobile medical units visiting remote villages', 'وحدات طبية متنقلة تزور القرى النائية', 'program', 'active', 3500, '2024-03-01', '2025-12-31', 'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe'),
('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'Health Education Program', 'برنامج التثقيف الصحي', 'Community health awareness and disease prevention training', 'برنامج توعية صحية مجتمعية والتدريب على الوقاية من الأمراض', 'activity', 'completed', 8000, '2024-01-15', '2024-06-30', 'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe'),
('44444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222', 'Digital Health Records System', 'نظام السجلات الصحية الرقمية', 'Electronic medical records implementation across rural clinics', 'تطبيق السجلات الطبية الإلكترونية في العيادات الريفية', 'policy', 'planned', 10000, '2025-01-01', '2026-12-31', 'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe');

-- Insert Intervention Costs (10 records)
INSERT INTO cea_intervention_costs (intervention_id, cost_category, amount, time_period, description) VALUES
-- Telemedicine costs
('11111111-1111-1111-1111-111111111111', 'capital', 150000, 'one-time', 'Platform development and setup'),
('11111111-1111-1111-1111-111111111111', 'operating', 25000, 'annual', 'Server hosting and maintenance'),
('11111111-1111-1111-1111-111111111111', 'direct', 8000, 'monthly', 'Staff salaries and support'),
-- Mobile clinics costs
('22222222-2222-2222-2222-222222222221', 'capital', 280000, 'one-time', 'Vehicle purchase and medical equipment'),
('22222222-2222-2222-2222-222222222221', 'operating', 45000, 'annual', 'Vehicle maintenance and insurance'),
('22222222-2222-2222-2222-222222222221', 'direct', 12000, 'monthly', 'Medical staff salaries and fuel'),
-- Health education costs
('33333333-3333-3333-3333-333333333333', 'direct', 3500, 'monthly', 'Trainers and educational materials'),
('33333333-3333-3333-3333-333333333333', 'operating', 8000, 'one-time', 'Educational materials production'),
-- Digital records costs
('44444444-4444-4444-4444-444444444444', 'capital', 200000, 'one-time', 'System development and integration'),
('44444444-4444-4444-4444-444444444444', 'operating', 30000, 'annual', 'Cloud storage and technical support');

-- Insert Intervention Outcomes (7 records)
INSERT INTO cea_intervention_outcomes (intervention_id, outcome_type, outcome_measure, baseline_value, target_value, actual_value, unit, measurement_date, data_source) VALUES
-- Telemedicine outcomes
('11111111-1111-1111-1111-111111111111', 'health', 'Patients served', 0, 3000, 2450, 'patients', '2024-11-01', 'Platform analytics'),
('11111111-1111-1111-1111-111111111111', 'health', 'Average wait time reduction', 45, 7, 10, 'days', '2024-11-01', 'Patient feedback surveys'),
-- Mobile clinics outcomes
('22222222-2222-2222-2222-222222222221', 'health', 'Vaccinations administered', 500, 2000, 1850, 'doses', '2024-11-01', 'Medical records'),
('22222222-2222-2222-2222-222222222221', 'social', 'Villages covered', 8, 25, 22, 'villages', '2024-11-01', 'Route tracking'),
-- Health education outcomes
('33333333-3333-3333-3333-333333333333', 'education', 'People trained', 0, 8000, 7200, 'participants', '2024-06-30', 'Training attendance records'),
('33333333-3333-3333-3333-333333333333', 'health', 'Health literacy score', 45, 75, 68, 'percentage', '2024-06-30', 'Pre/post assessments'),
-- Digital records outcomes
('44444444-4444-4444-4444-444444444444', 'economic', 'Clinics digitized', 0, 15, 0, 'clinics', NULL, 'Implementation plan');

-- Insert QALY Parameters for Telemedicine
INSERT INTO cea_qaly_parameters (intervention_id, health_state_name, utility_score, duration_years, baseline_utility, population_affected, measurement_method) VALUES
('11111111-1111-1111-1111-111111111111', 'Access to primary care', 0.85, 2, 0.65, 2450, 'EQ-5D');

-- Insert DALY Parameters for Mobile Clinics
INSERT INTO cea_daly_parameters (intervention_id, condition_name, disability_weight, duration_years, age_at_onset, incidence_rate, mortality_rate, discount_rate, age_weighting_enabled, life_expectancy) VALUES
('22222222-2222-2222-2222-222222222221', 'Preventable infectious diseases', 0.15, 1.5, 25, 0.08, 0.02, 0.03, false, 75);

-- Insert CEA Analyses (3 records)
INSERT INTO cea_analyses (id, project_id, analysis_name, analysis_type, intervention_ids, time_horizon, discount_rate, perspective, results, created_by) VALUES
-- Analysis 1: Single intervention - Telemedicine
('aaaa1111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Telemedicine Cost-Effectiveness', 'single', '["11111111-1111-1111-1111-111111111111"]'::jsonb, '5_years', 0.03, 'healthcare', 
'{"interventions": [{"id": "11111111-1111-1111-1111-111111111111", "name": "Telemedicine Platform", "totalCost": 634000, "totalOutcome": 4165, "cer": 152.22, "costPerPatient": 258.78}], "summary": {"totalCost": 634000, "totalQALYs": 4165, "costPerQALY": 152.22}}'::jsonb, 
'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe'),
-- Analysis 2: Comparative - Telemedicine vs Mobile Clinics
('bbbb2222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Telemedicine vs Mobile Clinics', 'comparative', '["11111111-1111-1111-1111-111111111111", "22222222-2222-2222-2222-222222222221"]'::jsonb, '5_years', 0.03, 'societal',
'{"interventions": [{"id": "11111111-1111-1111-1111-111111111111", "name": "Telemedicine Platform", "totalCost": 634000, "totalOutcome": 4165, "cer": 152.22}, {"id": "22222222-2222-2222-2222-222222222221", "name": "Mobile Health Clinics", "totalCost": 824000, "totalOutcome": 3145, "cer": 262.04}], "icer": 186.32, "recommendation": "Telemedicine is more cost-effective for wide population reach"}'::jsonb,
'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe'),
-- Analysis 3: Incremental - Telemedicine + Health Education
('cccc3333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'Adding Health Education', 'incremental', '["11111111-1111-1111-1111-111111111111", "33333333-3333-3333-3333-333333333333"]'::jsonb, '1_year', 0.03, 'organizational',
'{"interventions": [{"id": "11111111-1111-1111-1111-111111111111", "name": "Telemedicine Platform", "totalCost": 200000, "totalOutcome": 2450}, {"id": "33333333-3333-3333-3333-333333333333", "name": "Health Education Program", "totalCost": 29000, "totalOutcome": 7200}], "combined": {"totalCost": 229000, "totalBeneficiaries": 9650, "synergyEffect": 0.15}, "incrementalCost": 29000, "incrementalEffect": 7200, "icer": 4.03}'::jsonb,
'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe');