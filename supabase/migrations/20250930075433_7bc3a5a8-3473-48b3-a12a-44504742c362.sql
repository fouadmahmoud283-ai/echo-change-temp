-- Drop the conflicting logframe_level_check constraint
-- This constraint expects lowercase values but our app uses title case
-- The logframe_type_check constraint (with title case) is the correct one
ALTER TABLE public.logframe 
DROP CONSTRAINT IF EXISTS logframe_level_check;