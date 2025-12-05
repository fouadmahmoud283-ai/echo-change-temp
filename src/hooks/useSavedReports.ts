import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface SavedReport {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  filters: {
    dateRange?: { from?: string; to?: string };
    indicators?: string[];
    beneficiaries?: string[];
    logframeElements?: string[];
    surveys?: string[];
    sdgs?: string[];
  };
  ai_narrative?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // New fields for enhanced reports
  status?: 'draft' | 'pending_review' | 'approved' | 'published';
  is_favorite?: boolean;
  approved_by?: string;
  approved_at?: string;
  published_at?: string;
  version?: number;
}

export const useSavedReports = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: savedReports, isLoading, error } = useQuery({
    queryKey: ['savedReports', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('saved_reports')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as SavedReport[];
    },
    enabled: !!user && !!projectId,
  });

  const createSavedReport = useMutation({
    mutationFn: async (report: Omit<SavedReport, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('saved_reports')
        .insert([{ ...report, created_by: user?.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedReports', projectId] });
      toast.success('Report saved successfully');
    },
    onError: (error) => {
      console.error('Error creating saved report:', error);
      toast.error('Failed to save report');
    },
  });

  const updateSavedReport = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<SavedReport> & { id: string }) => {
      const { data, error } = await supabase
        .from('saved_reports')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedReports', projectId] });
      toast.success('Report updated successfully');
    },
    onError: (error) => {
      console.error('Error updating saved report:', error);
      toast.error('Failed to update report');
    },
  });

  const deleteSavedReport = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('saved_reports')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedReports', projectId] });
      toast.success('Report deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting saved report:', error);
      toast.error('Failed to delete report');
    },
  });

  return {
    savedReports: savedReports || [],
    isLoading,
    error,
    createSavedReport,
    updateSavedReport,
    deleteSavedReport,
  };
};