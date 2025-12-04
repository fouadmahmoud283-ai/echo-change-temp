
-- Create survey_themes table for theme/code management
CREATE TABLE public.survey_themes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_id UUID NOT NULL REFERENCES public.surveys(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_ar TEXT,
  description TEXT,
  description_ar TEXT,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  parent_id UUID REFERENCES public.survey_themes(id) ON DELETE CASCADE,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create survey_coded_segments table for storing coded text segments
CREATE TABLE public.survey_coded_segments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  theme_id UUID NOT NULL REFERENCES public.survey_themes(id) ON DELETE CASCADE,
  response_id UUID NOT NULL REFERENCES public.survey_responses(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.survey_questions(id) ON DELETE CASCADE,
  text_segment TEXT NOT NULL,
  start_position INTEGER NOT NULL,
  end_position INTEGER NOT NULL,
  notes TEXT,
  sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  coded_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create survey_qualitative_insights table for caching AI insights
CREATE TABLE public.survey_qualitative_insights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_id UUID NOT NULL REFERENCES public.surveys(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.survey_questions(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL CHECK (insight_type IN ('themes', 'sentiment', 'summary', 'key_phrases')),
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  generated_by UUID,
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Create survey_saved_queries table for saving search queries
CREATE TABLE public.survey_saved_queries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_id UUID NOT NULL REFERENCES public.surveys(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  query_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.survey_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_coded_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_qualitative_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_saved_queries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for survey_themes
CREATE POLICY "Authenticated users can view themes" ON public.survey_themes
  FOR SELECT USING (true);

CREATE POLICY "Survey creators can manage themes" ON public.survey_themes
  FOR ALL USING (EXISTS (
    SELECT 1 FROM surveys s WHERE s.id = survey_themes.survey_id AND s.created_by = auth.uid()
  ));

-- RLS Policies for survey_coded_segments
CREATE POLICY "Authenticated users can view coded segments" ON public.survey_coded_segments
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage coded segments" ON public.survey_coded_segments
  FOR ALL USING (auth.role() = 'authenticated');

-- RLS Policies for survey_qualitative_insights
CREATE POLICY "Authenticated users can view insights" ON public.survey_qualitative_insights
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage insights" ON public.survey_qualitative_insights
  FOR ALL USING (auth.role() = 'authenticated');

-- RLS Policies for survey_saved_queries
CREATE POLICY "Users can view saved queries" ON public.survey_saved_queries
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their saved queries" ON public.survey_saved_queries
  FOR ALL USING (auth.uid() = created_by);

-- Create indexes for performance
CREATE INDEX idx_survey_themes_survey_id ON public.survey_themes(survey_id);
CREATE INDEX idx_survey_themes_parent_id ON public.survey_themes(parent_id);
CREATE INDEX idx_survey_coded_segments_theme_id ON public.survey_coded_segments(theme_id);
CREATE INDEX idx_survey_coded_segments_response_id ON public.survey_coded_segments(response_id);
CREATE INDEX idx_survey_coded_segments_question_id ON public.survey_coded_segments(question_id);
CREATE INDEX idx_survey_qualitative_insights_survey_id ON public.survey_qualitative_insights(survey_id);
CREATE INDEX idx_survey_qualitative_insights_question_id ON public.survey_qualitative_insights(question_id);
CREATE INDEX idx_survey_saved_queries_survey_id ON public.survey_saved_queries(survey_id);

-- Add trigger for updated_at
CREATE TRIGGER update_survey_themes_updated_at
  BEFORE UPDATE ON public.survey_themes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
