import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Profile {
  id: string;
  user_id: string;
  name: string;
  organization?: string;
  organization_id?: string;
  role: 'admin' | 'project_manager' | 'field_staff' | 'donor';
  language_preference: string;
  notification_settings: any;
  created_at: string;
  updated_at: string;
  phone?: string;
  job_title?: string;
  timezone?: string;
  profile_picture_url?: string;
  status?: string;
}

export const useProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data as Profile;
    },
    enabled: !!user?.id,
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      if (!user?.id) throw new Error('No user');
      
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });

  const completeRegistration = async () => {
    if (!user?.id) throw new Error('No user');
    
    const { error } = await supabase
      .from('profiles')
      .update({ status: 'active' })
      .eq('user_id', user.id);

    if (error) throw error;
    
    queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
  };

  return {
    profile,
    isLoading,
    error,
    updateProfile,
    completeRegistration,
  };
};