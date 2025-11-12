import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { CEAInterventionCost } from '@/types/cea';

export const useCEAInterventionCosts = (interventionId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch costs for an intervention
  const { data: costs, isLoading, error } = useQuery({
    queryKey: ['cea-intervention-costs', interventionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cea_intervention_costs')
        .select('*')
        .eq('intervention_id', interventionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CEAInterventionCost[];
    },
    enabled: !!user && !!interventionId,
  });

  // Create cost
  const createCost = useMutation({
    mutationFn: async (cost: Omit<CEAInterventionCost, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('cea_intervention_costs')
        .insert([cost])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-intervention-costs', interventionId] });
      toast.success('Cost added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add cost: ' + error.message);
    },
  });

  // Update cost
  const updateCost = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CEAInterventionCost> & { id: string }) => {
      const { data, error } = await supabase
        .from('cea_intervention_costs')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-intervention-costs', interventionId] });
      toast.success('Cost updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update cost: ' + error.message);
    },
  });

  // Delete cost
  const deleteCost = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('cea_intervention_costs')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-intervention-costs', interventionId] });
      toast.success('Cost deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete cost: ' + error.message);
    },
  });

  return {
    costs,
    isLoading,
    error,
    createCost,
    updateCost,
    deleteCost,
  };
};
