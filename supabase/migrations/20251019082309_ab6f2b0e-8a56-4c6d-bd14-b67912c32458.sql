-- Phase 2 & 3: Add new question types and enhance validation support
-- First drop the constraint if it exists
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'survey_questions_question_type_check'
  ) THEN
    ALTER TABLE survey_questions DROP CONSTRAINT survey_questions_question_type_check;
  END IF;
END $$;

-- Add the new constraint with all question types
ALTER TABLE survey_questions 
ADD CONSTRAINT survey_questions_question_type_check 
CHECK (question_type IN (
  -- Basic types
  'text', 'numeric', 'decimal', 'percentage', 'date', 'time', 'datetime',
  -- Selection types
  'yes_no', 'multiple_choice', 'checkbox', 'rating', 'ranking', 'acknowledge',
  -- Location & Media types
  'geolocation', 'photo', 'audio', 'video', 'file', 'signature',
  -- Advanced types
  'matrix', 'calculate', 'range', 'note', 'hidden', 'likert_scale'
));

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_survey_questions_type ON survey_questions(question_type);
CREATE INDEX IF NOT EXISTS idx_survey_questions_survey_id ON survey_questions(survey_id);

-- Update column comments
COMMENT ON COLUMN survey_questions.question_type IS 'Type of question: text, numeric, decimal, percentage, date, time, datetime, yes_no, multiple_choice, checkbox, rating, ranking, acknowledge, geolocation, photo, audio, video, file, signature, matrix, calculate, range, note, hidden, likert_scale';
COMMENT ON COLUMN survey_questions.validation_rules IS 'JSON object with validation rules: {min, max, minLength, maxLength, pattern, required, customMessage, fileTypes, maxFileSize, decimals}';
COMMENT ON COLUMN survey_questions.conditional_logic IS 'JSON object with conditional display logic: {showIf: [{questionId, operator, value}], skipTo: questionId}';
COMMENT ON COLUMN survey_questions.metadata IS 'JSON object with additional question metadata: {ratingMax, ratingIcon, rangeMin, rangeMax, rangeStep, formula, matrixRows, matrixColumns, fileTypes, maxFileSize}';