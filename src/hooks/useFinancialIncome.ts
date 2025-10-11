import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface FinancialIncome {
  id: string;
  project_id: string;
  date: string;
  source: string;
  description: string;
  amount: number;
  attachment_url?: string;
  created_at: string;
  updated_at: string;
}

export const useFinancialIncome = (projectId: string) => {
  const queryClient = useQueryClient();

  const { data: income = [], isLoading } = useQuery({
    queryKey: ['financial-income', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('financial_income')
        .select('*')
        .eq('project_id', projectId)
        .order('date', { ascending: false });

      if (error) throw error;
      return data as FinancialIncome[];
    },
    enabled: !!projectId,
  });

  const addIncome = useMutation({
    mutationFn: async (income: Omit<FinancialIncome, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('financial_income')
        .insert([income])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-income', projectId] });
      toast({ title: 'Income added successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error adding income',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateIncome = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<FinancialIncome> & { id: string }) => {
      const { data, error } = await supabase
        .from('financial_income')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-income', projectId] });
      toast({ title: 'Income updated successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error updating income',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteIncome = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('financial_income')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-income', projectId] });
      toast({ title: 'Income deleted successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error deleting income',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    income,
    isLoading,
    addIncome,
    updateIncome,
    deleteIncome,
  };
};