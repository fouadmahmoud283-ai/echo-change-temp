import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { CEAAnalysis } from '@/types/cea';

export const useCEAAnalyses = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch analyses for a project
  const { data: analyses, isLoading, error } = useQuery({
    queryKey: ['cea-analyses', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cea_analyses')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CEAAnalysis[];
    },
    enabled: !!user && !!projectId,
  });

  // Create analysis
  const createAnalysis = useMutation({
    mutationFn: async (analysis: Omit<CEAAnalysis, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('cea_analyses')
        .insert([{
          ...analysis,
          created_by: user?.id,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-analyses', projectId] });
      toast.success('Analysis created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create analysis: ' + error.message);
    },
  });

  // Update analysis
  const updateAnalysis = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CEAAnalysis> & { id: string }) => {
      const { data, error } = await supabase
        .from('cea_analyses')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-analyses', projectId] });
      toast.success('Analysis updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update analysis: ' + error.message);
    },
  });

  // Delete analysis
  const deleteAnalysis = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('cea_analyses')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cea-analyses', projectId] });
      toast.success('Analysis deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete analysis: ' + error.message);
    },
  });

  return {
    analyses,
    isLoading,
    error,
    createAnalysis,
    updateAnalysis,
    deleteAnalysis,
  };
};
