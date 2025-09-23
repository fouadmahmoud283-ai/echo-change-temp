-- Create logframe table for project logframes with hierarchy support
CREATE TABLE public.logframe (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('goal', 'outcome', 'output', 'activity')),
  statement TEXT NOT NULL,
  indicator_id UUID,
  parent_id UUID,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reports table for project reports
CREATE TABLE public.reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('monthly', 'quarterly', 'annual', 'milestone', 'final')),
  description TEXT,
  file_url TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create survey_questions table (separate from surveys jsonb)
CREATE TABLE public.survey_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_id UUID NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('text', 'multiple_choice', 'rating', 'boolean', 'date', 'number')),
  options JSONB DEFAULT '[]'::jsonb,
  is_required BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.logframe ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_questions ENABLE ROW LEVEL SECURITY;

-- Add foreign key constraints for data integrity
-- Projects table foreign keys
ALTER TABLE public.projects ADD CONSTRAINT fk_projects_created_by 
  FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Beneficiaries table foreign keys
ALTER TABLE public.beneficiaries ADD CONSTRAINT fk_beneficiaries_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;

-- Indicators table foreign keys  
ALTER TABLE public.indicators ADD CONSTRAINT fk_indicators_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;

-- Project team foreign keys
ALTER TABLE public.project_team ADD CONSTRAINT fk_project_team_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;
ALTER TABLE public.project_team ADD CONSTRAINT fk_project_team_user 
  FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Project documents foreign keys
ALTER TABLE public.project_documents ADD CONSTRAINT fk_project_documents_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;
ALTER TABLE public.project_documents ADD CONSTRAINT fk_project_documents_uploaded_by 
  FOREIGN KEY (uploaded_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Surveys foreign keys
ALTER TABLE public.surveys ADD CONSTRAINT fk_surveys_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;
ALTER TABLE public.surveys ADD CONSTRAINT fk_surveys_created_by 
  FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Survey responses foreign keys
ALTER TABLE public.survey_responses ADD CONSTRAINT fk_survey_responses_survey 
  FOREIGN KEY (survey_id) REFERENCES public.surveys(id) ON DELETE CASCADE;
ALTER TABLE public.survey_responses ADD CONSTRAINT fk_survey_responses_submitted_by 
  FOREIGN KEY (submitted_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- New tables foreign keys
ALTER TABLE public.logframe ADD CONSTRAINT fk_logframe_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;
ALTER TABLE public.logframe ADD CONSTRAINT fk_logframe_indicator 
  FOREIGN KEY (indicator_id) REFERENCES public.indicators(id) ON DELETE SET NULL;
ALTER TABLE public.logframe ADD CONSTRAINT fk_logframe_parent 
  FOREIGN KEY (parent_id) REFERENCES public.logframe(id) ON DELETE SET NULL;

ALTER TABLE public.reports ADD CONSTRAINT fk_reports_project 
  FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;
ALTER TABLE public.reports ADD CONSTRAINT fk_reports_created_by 
  FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

ALTER TABLE public.survey_questions ADD CONSTRAINT fk_survey_questions_survey 
  FOREIGN KEY (survey_id) REFERENCES public.surveys(id) ON DELETE CASCADE;

-- Create RLS policies for new tables
-- Logframe policies
CREATE POLICY "Authenticated users can view logframe" 
ON public.logframe FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage logframe" 
ON public.logframe FOR ALL USING (true);

-- Reports policies
CREATE POLICY "Authenticated users can view reports" 
ON public.reports FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create reports" 
ON public.reports FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Report creators can update their reports" 
ON public.reports FOR UPDATE USING (auth.uid() = created_by);

-- Survey questions policies
CREATE POLICY "Authenticated users can view survey questions" 
ON public.survey_questions FOR SELECT USING (true);

CREATE POLICY "Survey creators can manage questions" 
ON public.survey_questions FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.surveys s 
    WHERE s.id = survey_questions.survey_id 
    AND s.created_by = auth.uid()
  )
);

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_logframe_updated_at
  BEFORE UPDATE ON public.logframe
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_logframe_project_id ON public.logframe(project_id);
CREATE INDEX idx_logframe_parent_id ON public.logframe(parent_id);
CREATE INDEX idx_reports_project_id ON public.reports(project_id);
CREATE INDEX idx_survey_questions_survey_id ON public.survey_questions(survey_id);
CREATE INDEX idx_beneficiaries_project_id ON public.beneficiaries(project_id);
CREATE INDEX idx_indicators_project_id ON public.indicators(project_id);
CREATE INDEX idx_project_team_project_id ON public.project_team(project_id);
CREATE INDEX idx_surveys_project_id ON public.surveys(project_id);