import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface LogframeEntry {
  id: string;
  project_id: string;
  level: 'goal' | 'outcome' | 'output' | 'activity';
  statement: string;
  indicator_id?: string;
  parent_id?: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export const useLogframe = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: logframe, isLoading, error } = useQuery({
    queryKey: ['logframe', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('logframe')
        .select('*')
        .eq('project_id', projectId)
        .order('order_index');

      if (error) throw error;
      return data as LogframeEntry[];
    },
    enabled: !!user && !!projectId,
  });

  const createLogframeEntry = useMutation({
    mutationFn: async (entry: Omit<LogframeEntry, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('logframe')
        .insert([entry])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logframe', projectId] });
    },
  });

  const updateLogframeEntry = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LogframeEntry> & { id: string }) => {
      const { data, error } = await supabase
        .from('logframe')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logframe', projectId] });
    },
  });

  const deleteLogframeEntry = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('logframe')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logframe', projectId] });
    },
  });

  return {
    logframe,
    isLoading,
    error,
    createLogframeEntry,
    updateLogframeEntry,
    deleteLogframeEntry,
  };
};