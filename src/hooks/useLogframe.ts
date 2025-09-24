import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface LogframeItem {
  id: string;
  project_id: string;
  level: 'goal' | 'outcome' | 'output' | 'activity';
  statement: string;
  description?: string;
  assumptions?: string;
  indicator_id?: string;
  parent_id?: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export const useLogframe = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: logframeItems = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['logframe', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('logframe')
        .select('*')
        .eq('project_id', projectId)
        .order('level', { ascending: true })
        .order('order_index', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!projectId,
  });

  const createLogframeItem = useMutation({
    mutationFn: async (newItem: Omit<LogframeItem, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('logframe')
        .insert([{
          ...newItem,
          project_id: projectId,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logframe', projectId] });
      toast({
        title: "Success",
        description: "Logframe item created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create logframe item",
        variant: "destructive",
      });
    },
  });

  const updateLogframeItem = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LogframeItem> & { id: string }) => {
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
      toast({
        title: "Success",
        description: "Logframe item updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update logframe item",
        variant: "destructive",
      });
    },
  });

  const deleteLogframeItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('logframe')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logframe', projectId] });
      toast({
        title: "Success",
        description: "Logframe item deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete logframe item",
        variant: "destructive",
      });
    },
  });

  // Helper functions for hierarchy
  const getItemsByLevel = (level: string) => {
    return logframeItems.filter(item => item.level === level);
  };

  const getChildren = (parentId: string) => {
    return logframeItems.filter(item => item.parent_id === parentId);
  };

  const getHierarchy = () => {
    const goals = getItemsByLevel('goal');
    return goals.map(goal => ({
      ...goal,
      children: getItemsByLevel('outcome').filter(outcome => outcome.parent_id === goal.id).map(outcome => ({
        ...outcome,
        children: getItemsByLevel('output').filter(output => output.parent_id === outcome.id).map(output => ({
          ...output,
          children: getItemsByLevel('activity').filter(activity => activity.parent_id === output.id)
        }))
      }))
    }));
  };

  return {
    logframeItems,
    isLoading,
    error,
    createLogframeItem,
    updateLogframeItem,
    deleteLogframeItem,
    getItemsByLevel,
    getChildren,
    getHierarchy,
  };
};