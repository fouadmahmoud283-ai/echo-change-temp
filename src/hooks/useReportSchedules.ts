import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface ReportSchedule {
  id: string;
  report_template_id: string;
  project_id: string;
  frequency: 'weekly' | 'monthly' | 'quarterly';
  recipients: string[];
  next_run_date?: string;
  last_run_date?: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export const useReportSchedules = (projectId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: schedules, isLoading, error } = useQuery({
    queryKey: ['reportSchedules', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('report_schedules')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ReportSchedule[];
    },
    enabled: !!user && !!projectId,
  });

  const createSchedule = useMutation({
    mutationFn: async (schedule: Omit<ReportSchedule, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('report_schedules')
        .insert([{ ...schedule, created_by: user?.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportSchedules', projectId] });
      toast.success('Schedule created successfully');
    },
    onError: (error) => {
      console.error('Error creating schedule:', error);
      toast.error('Failed to create schedule');
    },
  });

  const updateSchedule = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ReportSchedule> & { id: string }) => {
      const { data, error } = await supabase
        .from('report_schedules')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportSchedules', projectId] });
      toast.success('Schedule updated successfully');
    },
    onError: (error) => {
      console.error('Error updating schedule:', error);
      toast.error('Failed to update schedule');
    },
  });

  const deleteSchedule = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('report_schedules')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportSchedules', projectId] });
      toast.success('Schedule deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting schedule:', error);
      toast.error('Failed to delete schedule');
    },
  });

  return {
    schedules: schedules || [],
    isLoading,
    error,
    createSchedule,
    updateSchedule,
    deleteSchedule,
  };
};
