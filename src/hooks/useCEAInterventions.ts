import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { CEAIntervention } from '@/types/cea';

export const useCEAInterventions = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch interventions
  const { data: interventions, isLoading, error } = useQuery({
    queryKey: ['cea-interventions', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cea_interventions')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CEAIntervention[];
    },
    enabled: !!user && !!projectId,
  });

  // Create intervention
  const createIntervention = useMutation({
    mutationFn: async (intervention: Omit<CEAIntervention, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('cea_interventions')
        .insert([{
          ...intervention,
          created_by: user?.id,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-interventions', projectId] });
      toast.success('Intervention created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create intervention: ' + error.message);
    },
  });

  // Update intervention
  const updateIntervention = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CEAIntervention> & { id: string }) => {
      const { data, error } = await supabase
        .from('cea_interventions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-interventions', projectId] });
      toast.success('Intervention updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update intervention: ' + error.message);
    },
  });

  // Delete intervention
  const deleteIntervention = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('cea_interventions')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-interventions', projectId] });
      toast.success('Intervention deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete intervention: ' + error.message);
    },
  });

  return {
    interventions,
    isLoading,
    error,
    createIntervention,
    updateIntervention,
    deleteIntervention,
  };
};
