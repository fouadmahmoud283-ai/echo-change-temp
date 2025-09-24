-- Add missing fields to beneficiaries table (if they don't exist)
DO $$ 
BEGIN 
    -- Add location column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'beneficiaries' AND column_name = 'location') THEN
        ALTER TABLE public.beneficiaries ADD COLUMN location text;
    END IF;
    
    -- Add category column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'beneficiaries' AND column_name = 'category') THEN
        ALTER TABLE public.beneficiaries ADD COLUMN category text;
    END IF;
    
    -- Add sdgs column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'beneficiaries' AND column_name = 'sdgs') THEN
        ALTER TABLE public.beneficiaries ADD COLUMN sdgs text[] DEFAULT '{}';
    END IF;
END $$;

-- Add foreign key constraint if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_beneficiaries_project_id' 
        AND table_name = 'beneficiaries'
    ) THEN
        ALTER TABLE public.beneficiaries 
        ADD CONSTRAINT fk_beneficiaries_project_id 
        FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add indexes for better performance (with conditional creation)
DO $$
BEGIN
    -- Only create location index if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_beneficiaries_location') THEN
        CREATE INDEX idx_beneficiaries_location ON public.beneficiaries(location);
    END IF;
    
    -- Only create category index if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_beneficiaries_category') THEN
        CREATE INDEX idx_beneficiaries_category ON public.beneficiaries(category);
    END IF;
END $$;