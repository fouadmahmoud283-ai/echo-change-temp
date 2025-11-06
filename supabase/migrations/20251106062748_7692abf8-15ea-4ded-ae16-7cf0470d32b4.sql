-- 1. Create indicator_question_links table (if not exists)
CREATE TABLE IF NOT EXISTS public.indicator_question_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  indicator_id UUID NOT NULL REFERENCES public.indicators(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.survey_questions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID,
  UNIQUE(indicator_id, question_id)
);

-- Enable RLS on indicator_question_links
ALTER TABLE public.indicator_question_links ENABLE ROW LEVEL SECURITY;

-- Drop existing policies and recreate
DROP POLICY IF EXISTS "Authenticated users can view indicator question links" ON public.indicator_question_links;
DROP POLICY IF EXISTS "Authenticated users can create indicator question links" ON public.indicator_question_links;
DROP POLICY IF EXISTS "Authenticated users can delete indicator question links" ON public.indicator_question_links;

CREATE POLICY "Authenticated users can view indicator question links"
  ON public.indicator_question_links
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create indicator question links"
  ON public.indicator_question_links
  FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can delete indicator question links"
  ON public.indicator_question_links
  FOR DELETE
  USING (true);

-- 2. Add new columns to indicators table
ALTER TABLE public.indicators 
  ADD COLUMN IF NOT EXISTS auto_calculate BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_calculated_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS calculation_source TEXT DEFAULT 'manual';

-- Add check constraint for calculation_source
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'indicators_calculation_source_check'
  ) THEN
    ALTER TABLE public.indicators 
    ADD CONSTRAINT indicators_calculation_source_check 
    CHECK (calculation_source IN ('manual', 'survey', 'hybrid'));
  END IF;
END $$;

-- 3. Create indicator_calculation_history table
CREATE TABLE IF NOT EXISTS public.indicator_calculation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  indicator_id UUID NOT NULL REFERENCES public.indicators(id) ON DELETE CASCADE,
  previous_value TEXT,
  new_value TEXT,
  calculation_method TEXT,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  triggered_by TEXT,
  contributing_responses JSONB DEFAULT '[]'::jsonb
);

-- Enable RLS on indicator_calculation_history
ALTER TABLE public.indicator_calculation_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies and recreate
DROP POLICY IF EXISTS "Authenticated users can view calculation history" ON public.indicator_calculation_history;
DROP POLICY IF EXISTS "System can insert calculation history" ON public.indicator_calculation_history;

CREATE POLICY "Authenticated users can view calculation history"
  ON public.indicator_calculation_history
  FOR SELECT
  USING (true);

CREATE POLICY "System can insert calculation history"
  ON public.indicator_calculation_history
  FOR INSERT
  WITH CHECK (true);

-- 4. Create function to calculate indicator from surveys
CREATE OR REPLACE FUNCTION public.calculate_indicator_from_surveys(p_indicator_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_indicator RECORD;
  v_calculation_type TEXT;
  v_new_value NUMERIC;
  v_previous_value TEXT;
  v_response_count INTEGER;
BEGIN
  -- Get indicator details
  SELECT * INTO v_indicator FROM public.indicators WHERE id = p_indicator_id;
  
  -- Only calculate if auto_calculate is enabled
  IF NOT v_indicator.auto_calculate THEN
    RETURN;
  END IF;
  
  v_calculation_type := COALESCE(v_indicator.calculation_type, 'sum');
  v_previous_value := v_indicator.actual_value;
  
  -- Get all survey answers linked to this indicator
  WITH linked_answers AS (
    SELECT 
      sa.answer_value,
      CAST(sa.answer_value->>'value' AS NUMERIC) AS numeric_value
    FROM public.survey_answers sa
    JOIN public.indicator_question_links iql ON iql.question_id = sa.question_id
    WHERE iql.indicator_id = p_indicator_id
      AND sa.answer_value->>'value' IS NOT NULL
      AND sa.answer_value->>'value' ~ '^[0-9]+\.?[0-9]*$'
  )
  SELECT 
    CASE v_calculation_type
      WHEN 'sum' THEN SUM(numeric_value)
      WHEN 'average' THEN AVG(numeric_value)
      WHEN 'median' THEN PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY numeric_value)
      WHEN 'last_collected' THEN MAX(numeric_value)
      ELSE SUM(numeric_value)
    END,
    COUNT(*)
  INTO v_new_value, v_response_count
  FROM linked_answers;
  
  -- Only update if we have responses
  IF v_response_count > 0 AND v_new_value IS NOT NULL THEN
    -- Update the indicator
    UPDATE public.indicators
    SET 
      actual_value = v_new_value::TEXT,
      last_calculated_at = now(),
      calculation_source = 'survey'
    WHERE id = p_indicator_id;
    
    -- Log the calculation
    INSERT INTO public.indicator_calculation_history (
      indicator_id,
      previous_value,
      new_value,
      calculation_method,
      triggered_by,
      contributing_responses
    ) VALUES (
      p_indicator_id,
      v_previous_value,
      v_new_value::TEXT,
      v_calculation_type,
      'trigger',
      jsonb_build_object('response_count', v_response_count)
    );
  END IF;
END;
$$;

-- 5. Create trigger function to auto-calculate on survey answer insert
CREATE OR REPLACE FUNCTION public.on_survey_answer_inserted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_indicator_id UUID;
BEGIN
  -- Find all indicators linked to this question
  FOR v_indicator_id IN 
    SELECT indicator_id 
    FROM public.indicator_question_links 
    WHERE question_id = NEW.question_id
  LOOP
    -- Calculate each linked indicator
    PERFORM public.calculate_indicator_from_surveys(v_indicator_id);
  END LOOP;
  
  RETURN NEW;
END;
$$;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_calculate_indicator_on_answer ON public.survey_answers;
CREATE TRIGGER trigger_calculate_indicator_on_answer
  AFTER INSERT ON public.survey_answers
  FOR EACH ROW
  EXECUTE FUNCTION public.on_survey_answer_inserted();

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_indicator_question_links_indicator ON public.indicator_question_links(indicator_id);
CREATE INDEX IF NOT EXISTS idx_indicator_question_links_question ON public.indicator_question_links(question_id);
CREATE INDEX IF NOT EXISTS idx_indicator_calculation_history_indicator ON public.indicator_calculation_history(indicator_id);
CREATE INDEX IF NOT EXISTS idx_indicators_auto_calculate ON public.indicators(auto_calculate) WHERE auto_calculate = true;