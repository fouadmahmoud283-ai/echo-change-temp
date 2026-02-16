import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invokeFn } from '@/lib/api';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CreateNotificationParams {
  user_id: string;
  type: 'system' | 'user' | 'ai';
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, any>;
}

export const useCreateNotification = () => {
  const queryClient = useQueryClient();

  const createNotificationMutation = useMutation({
    mutationFn: async (params: CreateNotificationParams) => {
      const { data, error } = await invokeFn('create-notification', {
        body: params,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error: any) => {
      console.error('Failed to create notification:', error);
      toast.error('Failed to send notification');
    },
  });

  return {
    createNotification: createNotificationMutation.mutate,
    isCreating: createNotificationMutation.isPending,
  };
};
