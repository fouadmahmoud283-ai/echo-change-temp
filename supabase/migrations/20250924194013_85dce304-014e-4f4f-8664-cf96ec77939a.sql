-- Add missing columns to the logframe table
ALTER TABLE public.logframe 
ADD COLUMN description text,
ADD COLUMN assumptions text;

-- Update existing records to have proper level values if needed
UPDATE public.logframe 
SET level = CASE 
  WHEN level NOT IN ('goal', 'outcome', 'output', 'activity') THEN 'activity'
  ELSE level
END;