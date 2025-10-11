import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface FinancialExpense {
  id: string;
  project_id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  payment_type: string;
  receipt_url?: string;
  added_by?: string;
  linked_activity_id?: string;
  created_at: string;
  updated_at: string;
}

export const useFinancialExpenses = (projectId: string) => {
  const queryClient = useQueryClient();

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['financial-expenses', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('financial_expenses')
        .select('*')
        .eq('project_id', projectId)
        .order('date', { ascending: false });

      if (error) throw error;
      return data as FinancialExpense[];
    },
    enabled: !!projectId,
  });

  const addExpense = useMutation({
    mutationFn: async (expense: Omit<FinancialExpense, 'id' | 'created_at' | 'updated_at'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('financial_expenses')
        .insert([{ ...expense, added_by: user?.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-expenses', projectId] });
      toast({ title: 'Expense added successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error adding expense',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateExpense = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<FinancialExpense> & { id: string }) => {
      const { data, error } = await supabase
        .from('financial_expenses')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-expenses', projectId] });
      toast({ title: 'Expense updated successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error updating expense',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteExpense = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('financial_expenses')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-expenses', projectId] });
      toast({ title: 'Expense deleted successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error deleting expense',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    expenses,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense,
  };
};