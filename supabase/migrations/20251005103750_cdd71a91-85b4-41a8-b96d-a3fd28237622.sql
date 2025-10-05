-- Add position columns to logframe table for interactive diagram
ALTER TABLE public.logframe 
ADD COLUMN position_x numeric DEFAULT 0,
ADD COLUMN position_y numeric DEFAULT 0;

-- Add index for better query performance
CREATE INDEX idx_logframe_project_type ON public.logframe(project_id, type);