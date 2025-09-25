-- Create survey_answers table for normalized response storage
CREATE TABLE public.survey_answers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  response_id uuid NOT NULL REFERENCES public.survey_responses(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.survey_questions(id) ON DELETE CASCADE,
  answer_value jsonb NOT NULL DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add status column to surveys table
ALTER TABLE public.surveys 
ADD COLUMN status text NOT NULL DEFAULT 'draft' 
CHECK (status IN ('draft', 'published', 'closed'));

-- Add order_index to survey_questions if it doesn't exist
ALTER TABLE public.survey_questions 
ALTER COLUMN order_index SET DEFAULT 0;

-- Enable RLS on survey_answers table
ALTER TABLE public.survey_answers ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for survey_answers
CREATE POLICY "Authenticated users can view survey answers" 
ON public.survey_answers 
FOR SELECT 
USING (true);

CREATE POLICY "Survey creators can manage answers" 
ON public.survey_answers 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 
    FROM public.survey_responses sr
    JOIN public.surveys s ON sr.survey_id = s.id
    WHERE sr.id = survey_answers.response_id 
    AND s.created_by = auth.uid()
  )
);

-- Add indexes for better performance
CREATE INDEX idx_survey_answers_response_id ON public.survey_answers(response_id);
CREATE INDEX idx_survey_answers_question_id ON public.survey_answers(question_id);
CREATE INDEX idx_surveys_project_status ON public.surveys(project_id, status);
CREATE INDEX idx_survey_questions_survey_order ON public.survey_questions(survey_id, order_index);