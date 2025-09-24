import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Indicator {
  id: string;
  project_id: string;
  name: string;
  type: 'numeric' | 'percentage' | 'qualitative' | 'text';
  target_value: string;
  actual_value: string;
  unit: string;
  description?: string;
  created_at: string;
  updated_at: string;
  // Custom fields for the UI
  source_library: 'sdg' | 'iris' | 'esg' | 'custom';
  calculation_type: 'sum' | 'average' | 'median' | 'last_collected';
  sdg_indicator?: string;
  iris_indicator?: string;
  esg_indicator?: string;
}

export const useIndicators = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: indicators = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['indicators', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('indicators')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!projectId,
  });

  const createIndicator = useMutation({
    mutationFn: async (newIndicator: Omit<Indicator, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('indicators')
        .insert([{
          ...newIndicator,
          project_id: projectId,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators', projectId] });
      toast({
        title: "Success",
        description: "Indicator created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create indicator",
        variant: "destructive",
      });
    },
  });

  const updateIndicator = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Indicator> & { id: string }) => {
      const { data, error } = await supabase
        .from('indicators')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators', projectId] });
      toast({
        title: "Success",
        description: "Indicator updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update indicator",
        variant: "destructive",
      });
    },
  });

  const deleteIndicator = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('indicators')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators', projectId] });
      toast({
        title: "Success",
        description: "Indicator deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete indicator",
        variant: "destructive",
      });
    },
  });

  return {
    indicators,
    isLoading,
    error,
    createIndicator,
    updateIndicator,
    deleteIndicator,
  };
};