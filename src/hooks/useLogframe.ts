import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface LogframeItem {
  id: string;
  project_id: string;
  type: string; // Database returns string, will be 'Goal' | 'Outcome' | 'Output' | 'Activity'
  name: string;
  description?: string | null;
  assumptions?: string | null;
  means_of_verification?: string | null;
  linked_indicator_id?: string | null;
  parent_id?: string | null;
  order_index: number | null;
  position_x?: number | null;
  position_y?: number | null;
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
        .order('type', { ascending: true })
        .order('order_index', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!projectId,
  });

  const createLogframeItem = useMutation({
    mutationFn: async (newItem: Omit<LogframeItem, 'id' | 'created_at' | 'updated_at'>) => {
      // Clean UUID fields: convert empty strings to null
      const cleanedItem = {
        ...newItem,
        project_id: projectId,
        linked_indicator_id: newItem.linked_indicator_id || null,
        parent_id: newItem.parent_id || null,
      };
      
      const { data, error } = await supabase
        .from('logframe')
        .insert([cleanedItem])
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
      // Clean UUID fields: convert empty strings to null
      const cleanedUpdates = {
        ...updates,
        linked_indicator_id: updates.linked_indicator_id || null,
        parent_id: updates.parent_id || null,
      };
      
      const { data, error } = await supabase
        .from('logframe')
        .update(cleanedUpdates)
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
  const getItemsByType = (type: string) => {
    return logframeItems.filter(item => item.type === type);
  };

  const getChildren = (parentId: string) => {
    return logframeItems.filter(item => item.parent_id === parentId);
  };

  const getHierarchy = () => {
    const goals = getItemsByType('Goal');
    return goals.map(goal => ({
      ...goal,
      children: getItemsByType('Outcome').filter(outcome => outcome.parent_id === goal.id).map(outcome => ({
        ...outcome,
        children: getItemsByType('Output').filter(output => output.parent_id === outcome.id).map(output => ({
          ...output,
          children: getItemsByType('Activity').filter(activity => activity.parent_id === output.id)
        }))
      }))
    }));
  };

  // Cascading delete function
  const deleteLogframeItemCascade = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('delete_logframe_cascade', { logframe_id: id });
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logframe', projectId] });
      toast({
        title: "Success",
        description: "Logframe item and its children deleted successfully",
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

  return {
    logframeItems,
    isLoading,
    error,
    createLogframeItem,
    updateLogframeItem,
    deleteLogframeItem,
    deleteLogframeItemCascade,
    getItemsByType,
    getChildren,
    getHierarchy,
  };
};