-- Phase 1: Standardize question types and add new columns for survey_questions

-- First, update existing question types to standardized values
UPDATE survey_questions
SET question_type = CASE
  WHEN question_type IN ('number', 'numeric') THEN 'numeric'
  WHEN question_type IN ('boolean', 'yes_no') THEN 'yes_no'
  WHEN question_type = 'rating' THEN 'likert_scale'
  ELSE question_type
END;

-- Add new columns to survey_questions table
ALTER TABLE survey_questions
ADD COLUMN IF NOT EXISTS hint TEXT,
ADD COLUMN IF NOT EXISTS validation_rules JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS appearance TEXT,
ADD COLUMN IF NOT EXISTS conditional_logic JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Add CHECK constraint for question_type to ensure only valid types are used
ALTER TABLE survey_questions
DROP CONSTRAINT IF EXISTS survey_questions_question_type_check;

ALTER TABLE survey_questions
ADD CONSTRAINT survey_questions_question_type_check 
CHECK (question_type IN (
  'text',
  'numeric', 
  'percentage',
  'date',
  'yes_no',
  'multiple_choice',
  'checkbox',
  'likert_scale'
));

-- Add comment to document the question types
COMMENT ON COLUMN survey_questions.question_type IS 
'Valid question types: text, numeric, percentage, date, yes_no, multiple_choice, checkbox, likert_scale';

COMMENT ON COLUMN survey_questions.hint IS 
'Helper text displayed below the question to guide respondents';

COMMENT ON COLUMN survey_questions.validation_rules IS 
'JSON object containing validation rules like min/max values, regex patterns, etc.';

COMMENT ON COLUMN survey_questions.appearance IS 
'Visual appearance settings for the question (e.g., minimal, compact, full-width)';

COMMENT ON COLUMN survey_questions.conditional_logic IS 
'JSON object defining skip logic and conditional display rules';

COMMENT ON COLUMN survey_questions.metadata IS 
'Additional metadata for the question (e.g., tags, categories, custom fields)';