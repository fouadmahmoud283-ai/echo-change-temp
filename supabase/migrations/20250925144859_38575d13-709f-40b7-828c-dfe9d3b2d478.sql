-- Create roles table
CREATE TABLE public.roles (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  permissions jsonb NOT NULL DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Insert default roles
INSERT INTO public.roles (name, permissions) VALUES
('Project Manager', '{"team": {"view": true, "add": true, "edit": true, "remove": true}, "project": {"view": true, "edit": true}, "indicators": {"view": true, "add": true, "edit": true}, "logframe": {"view": true, "add": true, "edit": true}, "reports": {"view": true, "add": true, "edit": true}}'),
('Field Officer', '{"team": {"view": true, "add": false, "edit": false, "remove": false}, "project": {"view": true, "edit": false}, "indicators": {"view": true, "add": true, "edit": true}, "logframe": {"view": true, "add": false, "edit": false}, "reports": {"view": true, "add": true, "edit": false}}'),
('Data Analyst', '{"team": {"view": true, "add": false, "edit": false, "remove": false}, "project": {"view": true, "edit": false}, "indicators": {"view": true, "add": true, "edit": true}, "logframe": {"view": true, "add": false, "edit": false}, "reports": {"view": true, "add": true, "edit": true}}'),
('Viewer', '{"team": {"view": true, "add": false, "edit": false, "remove": false}, "project": {"view": true, "edit": false}, "indicators": {"view": true, "add": false, "edit": false}, "logframe": {"view": true, "add": false, "edit": false}, "reports": {"view": true, "add": false, "edit": false}}');

-- Add role_id column to project_team
ALTER TABLE public.project_team ADD COLUMN role_id uuid REFERENCES public.roles(id);

-- Migrate existing role text values to role_id
UPDATE public.project_team 
SET role_id = (
  CASE 
    WHEN role ILIKE '%manager%' OR role ILIKE '%lead%' OR role ILIKE '%admin%' THEN (SELECT id FROM public.roles WHERE name = 'Project Manager')
    WHEN role ILIKE '%analyst%' THEN (SELECT id FROM public.roles WHERE name = 'Data Analyst')
    WHEN role ILIKE '%field%' OR role ILIKE '%officer%' THEN (SELECT id FROM public.roles WHERE name = 'Field Officer')
    ELSE (SELECT id FROM public.roles WHERE name = 'Viewer')
  END
);

-- Set role_id as NOT NULL after migration
ALTER TABLE public.project_team ALTER COLUMN role_id SET NOT NULL;

-- Rename created_at to joined_at
ALTER TABLE public.project_team RENAME COLUMN created_at TO joined_at;

-- Drop the old role column
ALTER TABLE public.project_team DROP COLUMN role;

-- Enable RLS on roles table
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for roles (everyone can view roles)
CREATE POLICY "Anyone can view roles" 
ON public.roles 
FOR SELECT 
USING (true);

-- Add trigger for updated_at on roles table
CREATE TRIGGER update_roles_updated_at
BEFORE UPDATE ON public.roles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();