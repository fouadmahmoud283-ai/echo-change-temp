-- Insert 2 Demo Projects with Complete Data Across All Modules

-- ============================================================================
-- STEP 1: Insert Base Projects
-- ============================================================================

-- Project 1: Climate Resilience Training Program
INSERT INTO projects (
  id,
  name,
  description,
  start_date,
  end_date,
  budget,
  currency,
  donor,
  status,
  location,
  sdgs,
  created_by
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Climate Resilience Training Program',
  'Comprehensive training program to equip coastal communities with climate adaptation skills, disaster preparedness knowledge, and sustainable livelihood strategies to combat rising sea levels and extreme weather events.',
  '2025-01-15',
  '2026-12-31',
  185000,
  'USD',
  'Climate Action Network',
  'active',
  '{"city": "Jakarta", "country": "Indonesia", "address": "Jakarta, Indonesia", "latitude": -6.2088, "longitude": 106.8456, "region": "Java"}'::jsonb,
  ARRAY[13, 4, 17],
  (SELECT user_id FROM profiles LIMIT 1)
);

-- Project 2: Rural Healthcare Digital Transformation
INSERT INTO projects (
  id,
  name,
  description,
  start_date,
  end_date,
  budget,
  currency,
  donor,
  status,
  location,
  sdgs,
  created_by
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  'Rural Healthcare Digital Transformation',
  'Digital transformation initiative to modernize rural healthcare facilities with electronic health records, telemedicine capabilities, and mobile health applications for improved patient care and data-driven decision making.',
  '2025-03-01',
  '2027-02-28',
  220000,
  'EUR',
  'European Health Initiative',
  'planning',
  '{"city": "Kampala", "country": "Uganda", "address": "Kampala, Uganda", "latitude": 0.3476, "longitude": 32.5825, "region": "Central Region"}'::jsonb,
  ARRAY[3, 9, 10],
  (SELECT user_id FROM profiles LIMIT 1)
);

-- ============================================================================
-- STEP 2: Insert Beneficiaries
-- ============================================================================

-- Beneficiaries for Project 1 (Climate Resilience)
INSERT INTO beneficiaries (project_id, group_name, description, count, category, location, demographics, sdgs) VALUES
('11111111-1111-1111-1111-111111111111', 'Coastal Communities', 'Families living in coastal areas vulnerable to climate impacts', 1500, 'Direct Beneficiaries', 'Jakarta Coastal Areas', '{"age_groups": {"youth": 400, "adults": 800, "elderly": 300}, "gender": {"male": 700, "female": 800}}'::jsonb, ARRAY[13, 4]),
('11111111-1111-1111-1111-111111111111', 'Local Fishermen', 'Fishermen affected by changing marine ecosystems', 450, 'Direct Beneficiaries', 'Coastal Fishing Villages', '{"age_groups": {"adults": 350, "elderly": 100}, "gender": {"male": 380, "female": 70}}'::jsonb, ARRAY[13, 14]),
('11111111-1111-1111-1111-111111111111', 'School Children', 'Students receiving climate education', 800, 'Indirect Beneficiaries', 'Jakarta Schools', '{"age_groups": {"children": 600, "youth": 200}, "gender": {"male": 400, "female": 400}}'::jsonb, ARRAY[4, 13]);

-- Beneficiaries for Project 2 (Healthcare)
INSERT INTO beneficiaries (project_id, group_name, description, count, category, location, demographics, sdgs) VALUES
('22222222-2222-2222-2222-222222222222', 'Rural Healthcare Recipients', 'Patients in rural healthcare facilities receiving improved digital services', 12000, 'Direct Beneficiaries', 'Rural Uganda', '{"age_groups": {"children": 4000, "adults": 6000, "elderly": 2000}, "gender": {"male": 5500, "female": 6500}}'::jsonb, ARRAY[3, 9]),
('22222222-2222-2222-2222-222222222222', 'Healthcare Workers', 'Medical staff trained on digital health systems', 180, 'Direct Beneficiaries', 'Rural Clinics', '{"age_groups": {"adults": 150, "elderly": 30}, "gender": {"male": 70, "female": 110}}'::jsonb, ARRAY[3, 8]),
('22222222-2222-2222-2222-222222222222', 'Community Health Volunteers', 'Volunteers using mobile health apps for outreach', 250, 'Indirect Beneficiaries', 'Rural Communities', '{"age_groups": {"youth": 100, "adults": 150}, "gender": {"male": 100, "female": 150}}'::jsonb, ARRAY[3, 10]);

-- ============================================================================
-- STEP 3: Insert Indicators
-- ============================================================================

-- Indicators for Project 1 (Climate Resilience)
INSERT INTO indicators (project_id, name, description, type, target_value, actual_value, unit, source_library, calculation_type) VALUES
('11111111-1111-1111-1111-111111111111', 'Training Sessions Completed', 'Number of climate resilience training sessions delivered', 'numeric', '50', '12', 'sessions', 'custom', 'sum'),
('11111111-1111-1111-1111-111111111111', 'Community Members Trained', 'Total number of community members trained in climate adaptation', 'numeric', '1500', '380', 'people', 'custom', 'sum'),
('11111111-1111-1111-1111-111111111111', 'Climate Adaptation Plans Developed', 'Number of community-level climate adaptation plans created', 'numeric', '15', '4', 'plans', 'custom', 'sum'),
('11111111-1111-1111-1111-111111111111', 'Early Warning Systems Installed', 'Weather monitoring and early warning systems deployed', 'numeric', '10', '3', 'systems', 'custom', 'sum'),
('11111111-1111-1111-1111-111111111111', 'Households with Improved Resilience', 'Households implementing climate-resilient practices', 'numeric', '1000', '220', 'households', 'custom', 'sum');

-- Indicators for Project 2 (Healthcare)
INSERT INTO indicators (project_id, name, description, type, target_value, actual_value, unit, source_library, calculation_type) VALUES
('22222222-2222-2222-2222-222222222222', 'Clinics Digitized', 'Number of rural clinics with digital health record systems', 'numeric', '25', '5', 'clinics', 'custom', 'sum'),
('22222222-2222-2222-2222-222222222222', 'Patient Records Digitized', 'Number of patient records converted to digital format', 'numeric', '50000', '8500', 'records', 'custom', 'sum'),
('22222222-2222-2222-2222-222222222222', 'Healthcare Workers Trained', 'Medical staff trained on digital health systems', 'numeric', '180', '42', 'people', 'custom', 'sum'),
('22222222-2222-2222-2222-222222222222', 'Telemedicine Consultations', 'Remote consultations conducted via telemedicine', 'numeric', '5000', '450', 'consultations', 'custom', 'sum'),
('22222222-2222-2222-2222-222222222222', 'Reduced Patient Wait Time', 'Average reduction in patient wait time', 'percentage', '40', '15', 'percentage', 'custom', 'average');

-- ============================================================================
-- STEP 4: Insert Financial Expenses
-- ============================================================================

-- Expenses for Project 1 (Climate Resilience)
INSERT INTO financial_expenses (project_id, category, description, amount, date, payment_type, added_by) VALUES
('11111111-1111-1111-1111-111111111111', 'Training Materials', 'Educational materials and handbooks for climate resilience training', 12500, '2025-02-10', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('11111111-1111-1111-1111-111111111111', 'Personnel', 'Salaries for climate adaptation trainers (Q1 2025)', 28000, '2025-03-15', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('11111111-1111-1111-1111-111111111111', 'Equipment', 'Weather monitoring equipment and early warning systems', 18500, '2025-04-20', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('11111111-1111-1111-1111-111111111111', 'Travel', 'Transportation costs for field visits to coastal communities', 6800, '2025-05-05', 'cash', (SELECT user_id FROM profiles LIMIT 1)),
('11111111-1111-1111-1111-111111111111', 'Communications', 'Community awareness campaign and materials', 8200, '2025-06-12', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1));

-- Expenses for Project 2 (Healthcare)
INSERT INTO financial_expenses (project_id, category, description, amount, date, payment_type, added_by) VALUES
('22222222-2222-2222-2222-222222222222', 'Equipment', 'Digital health record software licenses (25 clinics)', 45000, '2025-03-15', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('22222222-2222-2222-2222-222222222222', 'Equipment', 'Computer hardware and tablets for healthcare facilities', 32000, '2025-04-10', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('22222222-2222-2222-2222-222222222222', 'Personnel', 'IT specialists for system implementation', 22000, '2025-03-20', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('22222222-2222-2222-2222-222222222222', 'Training', 'Digital literacy training for healthcare workers', 15000, '2025-05-01', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1)),
('22222222-2222-2222-2222-222222222222', 'Communications', 'Internet connectivity setup for rural clinics', 18000, '2025-04-25', 'bank_transfer', (SELECT user_id FROM profiles LIMIT 1));

-- ============================================================================
-- STEP 5: Insert Financial Income
-- ============================================================================

-- Income for Project 1 (Climate Resilience)
INSERT INTO financial_income (project_id, source, description, amount, date) VALUES
('11111111-1111-1111-1111-111111111111', 'Climate Action Network', 'First tranche - Project initiation and setup', 92500, '2025-01-20'),
('11111111-1111-1111-1111-111111111111', 'Climate Action Network', 'Second tranche - Q2 2025 activities', 46250, '2025-04-15');

-- Income for Project 2 (Healthcare)
INSERT INTO financial_income (project_id, source, description, amount, date) VALUES
('22222222-2222-2222-2222-222222222222', 'European Health Initiative', 'Initial funding - Planning phase', 55000, '2025-03-05'),
('22222222-2222-2222-2222-222222222222', 'European Health Initiative', 'Equipment procurement funding', 77000, '2025-04-18');

-- ============================================================================
-- STEP 6: Insert Logframe Structure
-- ============================================================================

-- Logframe for Project 1 (Climate Resilience)
INSERT INTO logframe (id, project_id, type, name, description, assumptions, order_index, parent_id) VALUES
('11111111-0001-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'Goal', 'Enhance Community Climate Resilience', 'Strengthen the capacity of coastal communities to adapt to and mitigate climate change impacts', 'Government policies support climate adaptation initiatives', 0, NULL);

INSERT INTO logframe (id, project_id, type, name, description, assumptions, order_index, parent_id) VALUES
('11111111-0002-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'Outcome', 'Communities Adopt Climate-Resilient Practices', 'Coastal communities implement learned adaptation strategies', 'Communities are willing to change traditional practices', 0, '11111111-0001-0000-0000-000000000000'),
('11111111-0003-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'Outcome', 'Improved Early Warning Systems', 'Effective early warning systems for climate disasters', 'Technology infrastructure is maintainable', 1, '11111111-0001-0000-0000-000000000000');

INSERT INTO logframe (id, project_id, type, name, description, assumptions, order_index, parent_id) VALUES
('11111111-0004-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'Output', 'Training Sessions Delivered', 'Comprehensive climate resilience training workshops', 'Trainers are available and qualified', 0, '11111111-0002-0000-0000-000000000000'),
('11111111-0005-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'Output', 'Educational Materials Distributed', 'Climate adaptation guides and resources', 'Materials are culturally appropriate', 1, '11111111-0002-0000-0000-000000000000');

-- Logframe for Project 2 (Healthcare)
INSERT INTO logframe (id, project_id, type, name, description, assumptions, order_index, parent_id) VALUES
('22222222-0001-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'Goal', 'Improve Rural Healthcare Access through Digital Innovation', 'Transform rural healthcare delivery through digital technologies to improve patient outcomes', 'Healthcare facilities have basic infrastructure and internet connectivity', 0, NULL);

INSERT INTO logframe (id, project_id, type, name, description, assumptions, order_index, parent_id) VALUES
('22222222-0002-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'Outcome', 'Enhanced Healthcare Service Efficiency', 'Reduced patient wait times and improved care coordination', 'Healthcare workers embrace digital systems', 0, '22222222-0001-0000-0000-000000000000'),
('22222222-0003-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'Outcome', 'Improved Health Data Management', 'Accurate and accessible patient health records', 'Data privacy regulations are followed', 1, '22222222-0001-0000-0000-000000000000');

INSERT INTO logframe (id, project_id, type, name, description, assumptions, order_index, parent_id) VALUES
('22222222-0004-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'Output', 'Digital Systems Installed', 'Electronic health record systems deployed', 'Internet connectivity is reliable', 0, '22222222-0002-0000-0000-000000000000'),
('22222222-0005-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'Output', 'Healthcare Workers Trained', 'Staff trained on digital health technologies', 'Training materials are effective', 1, '22222222-0002-0000-0000-000000000000');

-- ============================================================================
-- STEP 7: Insert Project Team Members
-- ============================================================================

-- Team for Project 1 (Climate Resilience)
INSERT INTO project_team (project_id, user_id, role_id, responsibilities)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  prof.user_id,
  r.id,
  ARRAY['Project Management', 'Stakeholder Coordination', 'Budget Management']
FROM profiles prof
CROSS JOIN roles r
WHERE r.name = 'Project Manager'
LIMIT 1;

-- Team for Project 2 (Healthcare)
INSERT INTO project_team (project_id, user_id, role_id, responsibilities)
SELECT 
  '22222222-2222-2222-2222-222222222222',
  prof.user_id,
  r.id,
  ARRAY['Technical Implementation', 'Digital Systems Setup', 'Staff Training']
FROM profiles prof
CROSS JOIN roles r
WHERE r.name = 'Project Manager'
LIMIT 1;

-- ============================================================================
-- STEP 8: Insert Surveys (with correct status values)
-- ============================================================================

-- Survey for Project 1 (Climate Resilience)
INSERT INTO surveys (id, project_id, title, description, status, questions, created_by) VALUES
('11111111-aaaa-0000-0000-000000000000', 
 '11111111-1111-1111-1111-111111111111',
 'Climate Resilience Training Feedback',
 'Post-training survey to assess knowledge gained and training effectiveness',
 'published',
 '[]'::jsonb,
 (SELECT user_id FROM profiles LIMIT 1));

-- Survey questions for Project 1
INSERT INTO survey_questions (survey_id, question_text, question_type, options, is_required, order_index) VALUES
('11111111-aaaa-0000-0000-000000000000', 'How would you rate the overall training content?', 'rating', '["1", "2", "3", "4", "5"]'::jsonb, true, 0),
('11111111-aaaa-0000-0000-000000000000', 'What climate adaptation strategies did you find most useful?', 'text', NULL, false, 1),
('11111111-aaaa-0000-0000-000000000000', 'Do you feel more prepared to handle climate-related disasters?', 'multiple_choice', '["Much more prepared", "Somewhat more prepared", "No change", "Less prepared"]'::jsonb, true, 2),
('11111111-aaaa-0000-0000-000000000000', 'Which topics would you like to learn more about?', 'checkbox', '["Flood management", "Drought adaptation", "Early warning systems", "Sustainable agriculture", "Community planning"]'::jsonb, false, 3);

-- Survey for Project 2 (Healthcare)
INSERT INTO surveys (id, project_id, title, description, status, questions, created_by) VALUES
('22222222-bbbb-0000-0000-000000000000',
 '22222222-2222-2222-2222-222222222222',
 'Digital Health System User Experience',
 'Survey for healthcare workers on the new digital health record system',
 'draft',
 '[]'::jsonb,
 (SELECT user_id FROM profiles LIMIT 1));

-- Survey questions for Project 2
INSERT INTO survey_questions (survey_id, question_text, question_type, options, is_required, order_index) VALUES
('22222222-bbbb-0000-0000-000000000000', 'How easy is it to use the digital health record system?', 'rating', '["1", "2", "3", "4", "5"]'::jsonb, true, 0),
('22222222-bbbb-0000-0000-000000000000', 'Has patient care improved since implementation?', 'multiple_choice', '["Significantly improved", "Somewhat improved", "No change", "Somewhat worse", "Significantly worse"]'::jsonb, true, 1),
('22222222-bbbb-0000-0000-000000000000', 'What challenges have you faced with the system?', 'text', NULL, false, 2),
('22222222-bbbb-0000-0000-000000000000', 'Which features do you use most frequently?', 'checkbox', '["Patient registration", "Medical history", "Prescriptions", "Lab results", "Appointment scheduling", "Reporting"]'::jsonb, false, 3);