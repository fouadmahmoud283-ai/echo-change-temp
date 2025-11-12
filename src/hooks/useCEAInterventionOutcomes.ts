import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { CEAInterventionOutcome } from '@/types/cea';

export const useCEAInterventionOutcomes = (interventionId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch outcomes
  const { data: outcomes, isLoading, error } = useQuery({
    queryKey: ['cea-intervention-outcomes', interventionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cea_intervention_outcomes')
        .select('*')
        .eq('intervention_id', interventionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CEAInterventionOutcome[];
    },
    enabled: !!user && !!interventionId,
  });

  // Create outcome
  const createOutcome = useMutation({
    mutationFn: async (outcome: Omit<CEAInterventionOutcome, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('cea_intervention_outcomes')
        .insert([outcome])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-intervention-outcomes', interventionId] });
      toast.success('Outcome added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add outcome: ' + error.message);
    },
  });

  // Update outcome
  const updateOutcome = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CEAInterventionOutcome> & { id: string }) => {
      const { data, error } = await supabase
        .from('cea_intervention_outcomes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-intervention-outcomes', interventionId] });
      toast.success('Outcome updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update outcome: ' + error.message);
    },
  });

  // Delete outcome
  const deleteOutcome = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('cea_intervention_outcomes')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-intervention-outcomes', interventionId] });
      toast.success('Outcome deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete outcome: ' + error.message);
    },
  });

  return {
    outcomes,
    isLoading,
    error,
    createOutcome,
    updateOutcome,
    deleteOutcome,
  };
};
