import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type Beneficiary = Database['public']['Tables']['beneficiaries']['Row'];
type BeneficiaryInsert = Database['public']['Tables']['beneficiaries']['Insert'];
type BeneficiaryUpdate = Database['public']['Tables']['beneficiaries']['Update'];

export const useBeneficiaries = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: beneficiaries, isLoading, error } = useQuery({
    queryKey: ['beneficiaries', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('beneficiaries')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Beneficiary[];
    },
    enabled: !!user && !!projectId,
  });

  const createBeneficiary = useMutation({
    mutationFn: async (beneficiary: BeneficiaryInsert) => {
      const { data, error } = await supabase
        .from('beneficiaries')
        .insert([{ ...beneficiary, project_id: projectId }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries', projectId] });
    },
  });

  const updateBeneficiary = useMutation({
    mutationFn: async ({ id, ...updates }: BeneficiaryUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('beneficiaries')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries', projectId] });
    },
  });

  const deleteBeneficiary = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('beneficiaries')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries', projectId] });
    },
  });

  return {
    beneficiaries: beneficiaries || [],
    isLoading,
    error,
    createBeneficiary,
    updateBeneficiary,
    deleteBeneficiary,
  };
};