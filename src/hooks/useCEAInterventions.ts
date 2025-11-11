import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { CEAIntervention } from '@/types/cea';

export const useCEAInterventions = (projectId: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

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

  const createIntervention = useMutation({
    mutationFn: async (intervention: Omit<CEAIntervention, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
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
      console.error('Error creating intervention:', error);
      toast.error('Failed to create intervention');
    },
  });

  const updateIntervention = useMutation({
    mutationFn: async ({ id, ...intervention }: Partial<CEAIntervention> & { id: string }) => {
      const { data, error } = await supabase
        .from('cea_interventions')
        .update(intervention)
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
      console.error('Error updating intervention:', error);
      toast.error('Failed to update intervention');
    },
  });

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
      console.error('Error deleting intervention:', error);
      toast.error('Failed to delete intervention');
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
