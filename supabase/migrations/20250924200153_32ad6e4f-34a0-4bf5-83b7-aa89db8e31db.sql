-- Update logframe table to match specified schema exactly
-- Rename columns to match requirements
ALTER TABLE public.logframe 
  RENAME COLUMN level TO type;

ALTER TABLE public.logframe 
  RENAME COLUMN statement TO name;

ALTER TABLE public.logframe 
  RENAME COLUMN indicator_id TO linked_indicator_id;

-- Add constraint to ensure type is one of the specified values
ALTER TABLE public.logframe 
  ADD CONSTRAINT logframe_type_check 
  CHECK (type IN ('Goal', 'Outcome', 'Output', 'Activity'));

-- Add foreign key constraint for linked_indicator_id
ALTER TABLE public.logframe 
  ADD CONSTRAINT logframe_linked_indicator_id_fkey 
  FOREIGN KEY (linked_indicator_id) 
  REFERENCES public.indicators(id) 
  ON DELETE SET NULL;

-- Add foreign key constraint for project_id  
ALTER TABLE public.logframe 
  ADD CONSTRAINT logframe_project_id_fkey 
  FOREIGN KEY (project_id) 
  REFERENCES public.projects(id) 
  ON DELETE CASCADE;

-- Add function for cascading delete of logframe hierarchy
CREATE OR REPLACE FUNCTION public.delete_logframe_cascade(logframe_id uuid)
RETURNS void AS $$
BEGIN
  -- Delete all children recursively
  WITH RECURSIVE logframe_tree AS (
    -- Start with the item to delete
    SELECT id, parent_id
    FROM public.logframe
    WHERE id = logframe_id
    
    UNION ALL
    
    -- Find all children recursively
    SELECT l.id, l.parent_id
    FROM public.logframe l
    INNER JOIN logframe_tree lt ON l.parent_id = lt.id
  )
  DELETE FROM public.logframe 
  WHERE id IN (SELECT id FROM logframe_tree);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;