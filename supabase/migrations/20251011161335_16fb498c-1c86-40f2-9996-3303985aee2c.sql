-- Create financial_expenses table
CREATE TABLE public.financial_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL CHECK (amount >= 0),
  payment_type TEXT NOT NULL,
  receipt_url TEXT,
  added_by UUID REFERENCES auth.users(id),
  linked_activity_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create financial_income table
CREATE TABLE public.financial_income (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  source TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL CHECK (amount >= 0),
  attachment_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.financial_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_income ENABLE ROW LEVEL SECURITY;

-- RLS Policies for financial_expenses
CREATE POLICY "Authenticated users can view expenses"
ON public.financial_expenses
FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can add expenses"
ON public.financial_expenses
FOR INSERT
WITH CHECK (auth.uid() = added_by);

CREATE POLICY "Authenticated users can update expenses"
ON public.financial_expenses
FOR UPDATE
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete expenses"
ON public.financial_expenses
FOR DELETE
USING (auth.role() = 'authenticated');

-- RLS Policies for financial_income
CREATE POLICY "Authenticated users can view income"
ON public.financial_income
FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage income"
ON public.financial_income
FOR ALL
USING (auth.role() = 'authenticated');

-- Create storage bucket for financial receipts
INSERT INTO storage.buckets (id, name, public) 
VALUES ('financial-receipts', 'financial-receipts', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for receipts
CREATE POLICY "Authenticated users can upload receipts"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'financial-receipts' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can view receipts"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'financial-receipts' 
  AND auth.role() = 'authenticated'
);

-- Trigger for updated_at
CREATE TRIGGER update_financial_expenses_updated_at
BEFORE UPDATE ON public.financial_expenses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_financial_income_updated_at
BEFORE UPDATE ON public.financial_income
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_financial_expenses_project_id ON public.financial_expenses(project_id);
CREATE INDEX idx_financial_expenses_date ON public.financial_expenses(date);
CREATE INDEX idx_financial_income_project_id ON public.financial_income(project_id);
CREATE INDEX idx_financial_income_date ON public.financial_income(date);