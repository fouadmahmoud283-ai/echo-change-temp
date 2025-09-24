-- Fix function search path security issue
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;