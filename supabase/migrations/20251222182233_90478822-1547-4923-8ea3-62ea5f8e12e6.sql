-- Create survey_templates table for reusable survey templates
CREATE TABLE public.survey_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ar TEXT,
  description TEXT,
  description_ar TEXT,
  category TEXT NOT NULL CHECK (category IN ('health', 'demographics', 'satisfaction', 'impact', 'registration')),
  tags TEXT[] DEFAULT '{}',
  source TEXT,
  estimated_time INTEGER DEFAULT 10,
  icon TEXT DEFAULT '📋',
  is_system BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create survey_template_questions table
CREATE TABLE public.survey_template_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES public.survey_templates(id) ON DELETE CASCADE NOT NULL,
  question_text TEXT NOT NULL,
  question_text_ar TEXT,
  question_type TEXT NOT NULL,
  options JSONB DEFAULT '[]',
  options_ar JSONB DEFAULT '[]',
  is_required BOOLEAN DEFAULT false,
  hint TEXT,
  hint_ar TEXT,
  validation_rules JSONB DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create question_library table for standalone reusable questions
CREATE TABLE public.question_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_ar TEXT,
  question_text TEXT NOT NULL,
  question_text_ar TEXT,
  question_type TEXT NOT NULL,
  options JSONB DEFAULT '[]',
  options_ar JSONB DEFAULT '[]',
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.survey_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_template_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_library ENABLE ROW LEVEL SECURITY;

-- RLS policies for survey_templates
CREATE POLICY "System admins can manage survey templates"
ON public.survey_templates FOR ALL
USING (is_system_admin(auth.uid()));

CREATE POLICY "Authenticated users can view active templates"
ON public.survey_templates FOR SELECT
USING (is_active = true AND auth.role() = 'authenticated');

-- RLS policies for survey_template_questions
CREATE POLICY "System admins can manage template questions"
ON public.survey_template_questions FOR ALL
USING (is_system_admin(auth.uid()));

CREATE POLICY "Authenticated users can view template questions"
ON public.survey_template_questions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.survey_templates st
    WHERE st.id = survey_template_questions.template_id
    AND (st.is_active = true OR is_system_admin(auth.uid()))
  )
);

-- RLS policies for question_library
CREATE POLICY "System admins can manage question library"
ON public.question_library FOR ALL
USING (is_system_admin(auth.uid()));

CREATE POLICY "Authenticated users can view active questions"
ON public.question_library FOR SELECT
USING (is_active = true AND auth.role() = 'authenticated');

-- Create indexes for better performance
CREATE INDEX idx_survey_templates_category ON public.survey_templates(category);
CREATE INDEX idx_survey_templates_is_active ON public.survey_templates(is_active);
CREATE INDEX idx_survey_template_questions_template_id ON public.survey_template_questions(template_id);
CREATE INDEX idx_survey_template_questions_order ON public.survey_template_questions(template_id, order_index);
CREATE INDEX idx_question_library_category ON public.question_library(category);
CREATE INDEX idx_question_library_is_active ON public.question_library(is_active);

-- Create trigger for updated_at
CREATE TRIGGER update_survey_templates_updated_at
  BEFORE UPDATE ON public.survey_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_question_library_updated_at
  BEFORE UPDATE ON public.question_library
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();