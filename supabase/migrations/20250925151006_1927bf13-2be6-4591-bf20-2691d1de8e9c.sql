-- Create saved_reports table for storing report configurations
CREATE TABLE public.saved_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.saved_reports ENABLE ROW LEVEL SECURITY;

-- Create policies for saved_reports
CREATE POLICY "Authenticated users can view saved reports" 
ON public.saved_reports 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create saved reports" 
ON public.saved_reports 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Report creators can update their saved reports" 
ON public.saved_reports 
FOR UPDATE 
USING (auth.uid() = created_by);

CREATE POLICY "Report creators can delete their saved reports" 
ON public.saved_reports 
FOR DELETE 
USING (auth.uid() = created_by);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_saved_reports_updated_at
BEFORE UPDATE ON public.saved_reports
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for better performance
CREATE INDEX idx_saved_reports_project_id ON public.saved_reports(project_id);
CREATE INDEX idx_saved_reports_created_by ON public.saved_reports(created_by);
CREATE INDEX idx_saved_reports_created_at ON public.saved_reports(created_at DESC);