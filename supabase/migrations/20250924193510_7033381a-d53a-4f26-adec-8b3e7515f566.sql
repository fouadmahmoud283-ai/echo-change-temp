-- First, add 'text' to the indicator_type enum
ALTER TYPE indicator_type ADD VALUE 'text';

-- Add the missing columns to the indicators table
ALTER TABLE public.indicators 
ADD COLUMN source_library text DEFAULT 'custom' CHECK (source_library IN ('sdg', 'iris', 'esg', 'custom')),
ADD COLUMN calculation_type text DEFAULT 'sum' CHECK (calculation_type IN ('sum', 'average', 'median', 'last_collected'));