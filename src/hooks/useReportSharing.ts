import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invokeFn } from '@/lib/api';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface ReportShare {
  id: string;
  report_id: string;
  share_token: string;
  share_type: 'public' | 'password_protected' | 'email_restricted';
  password_hash?: string;
  allowed_emails?: string[];
  expires_at?: string;
  view_count: number;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ReportShareView {
  id: string;
  share_id: string;
  viewed_at: string;
  viewer_ip?: string;
  viewer_email?: string;
  user_agent?: string;
  metadata?: Record<string, any>;
}

export interface CreateShareParams {
  report_id: string;
  share_type: 'public' | 'password_protected' | 'email_restricted';
  password?: string;
  allowed_emails?: string[];
  expires_at?: string;
}

const generateShareToken = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 24; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};

// Simple hash function for password (in production, use bcrypt on server)
const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const useReportSharing = (reportId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: shares, isLoading: sharesLoading } = useQuery({
    queryKey: ['reportShares', reportId],
    queryFn: async () => {
      if (!reportId) return [];
      const { data, error } = await supabase
        .from('report_shares')
        .select('*')
        .eq('report_id', reportId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ReportShare[];
    },
    enabled: !!user && !!reportId,
  });

  const { data: shareAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['reportShareAnalytics', reportId],
    queryFn: async () => {
      if (!reportId) return null;
      
      // Get all shares for this report
      const { data: sharesData, error: sharesError } = await supabase
        .from('report_shares')
        .select('id, view_count')
        .eq('report_id', reportId);

      if (sharesError) throw sharesError;

      const shareIds = sharesData?.map(s => s.id) || [];
      if (shareIds.length === 0) return { totalViews: 0, viewsByDay: [], recentViews: [] };

      // Get view records
      const { data: viewsData, error: viewsError } = await supabase
        .from('report_share_views')
        .select('*')
        .in('share_id', shareIds)
        .order('viewed_at', { ascending: false })
        .limit(100);

      if (viewsError) throw viewsError;

      const totalViews = sharesData?.reduce((sum, s) => sum + (s.view_count || 0), 0) || 0;

      // Group views by day
      const viewsByDay: { date: string; count: number }[] = [];
      const dayMap = new Map<string, number>();
      
      viewsData?.forEach(view => {
        const date = new Date(view.viewed_at).toISOString().split('T')[0];
        dayMap.set(date, (dayMap.get(date) || 0) + 1);
      });

      dayMap.forEach((count, date) => {
        viewsByDay.push({ date, count });
      });

      viewsByDay.sort((a, b) => a.date.localeCompare(b.date));

      return {
        totalViews,
        viewsByDay,
        recentViews: viewsData?.slice(0, 10) as ReportShareView[] || [],
      };
    },
    enabled: !!user && !!reportId,
  });

  const createShare = useMutation({
    mutationFn: async (params: CreateShareParams) => {
      const share_token = generateShareToken();
      let password_hash: string | undefined;

      if (params.share_type === 'password_protected' && params.password) {
        password_hash = await hashPassword(params.password);
      }

      const { data, error } = await supabase
        .from('report_shares')
        .insert([{
          report_id: params.report_id,
          share_token,
          share_type: params.share_type,
          password_hash,
          allowed_emails: params.allowed_emails,
          expires_at: params.expires_at,
          created_by: user?.id,
        }])
        .select()
        .single();

      if (error) throw error;
      return data as ReportShare;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportShares', reportId] });
      toast.success('Share link created');
    },
    onError: (error) => {
      console.error('Error creating share:', error);
      toast.error('Failed to create share link');
    },
  });

  const updateShare = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ReportShare> & { id: string }) => {
      const { data, error } = await supabase
        .from('report_shares')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportShares', reportId] });
      toast.success('Share settings updated');
    },
    onError: (error) => {
      console.error('Error updating share:', error);
      toast.error('Failed to update share settings');
    },
  });

  const deleteShare = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('report_shares')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportShares', reportId] });
      toast.success('Share link deleted');
    },
    onError: (error) => {
      console.error('Error deleting share:', error);
      toast.error('Failed to delete share link');
    },
  });

  const toggleShareActive = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { data, error } = await supabase
        .from('report_shares')
        .update({ is_active })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reportShares', reportId] });
      toast.success(data.is_active ? 'Share link activated' : 'Share link deactivated');
    },
    onError: (error) => {
      console.error('Error toggling share:', error);
      toast.error('Failed to update share status');
    },
  });

  return {
    shares: shares || [],
    sharesLoading,
    shareAnalytics,
    analyticsLoading,
    createShare,
    updateShare,
    deleteShare,
    toggleShareActive,
    hashPassword,
  };
};

// Hook for fetching public share data (no auth required)
export const usePublicReport = (token: string) => {
  return useQuery({
    queryKey: ['publicReport', token],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('share-report', {
        body: { action: 'get', token }
      });

      if (error) throw error;
      return data;
    },
    enabled: !!token,
    retry: false,
  });
};

export const verifySharePassword = async (token: string, password: string) => {
  const { data, error } = await supabase.functions.invoke('share-report', {
    body: { action: 'verify', token, password }
  });

  if (error) throw error;
  return data;
};

export const recordShareView = async (shareId: string, viewerEmail?: string) => {
  const { error } = await supabase.functions.invoke('share-report', {
    body: { action: 'recordView', shareId, viewerEmail }
  });

  if (error) {
    console.error('Error recording view:', error);
  }
};