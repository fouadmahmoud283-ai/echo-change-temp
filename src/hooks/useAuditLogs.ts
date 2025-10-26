import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  changes: any;
  metadata: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  profiles?: {
    name: string;
    email?: string;
  };
}

interface UseAuditLogsOptions {
  limit?: number;
  entityType?: string;
  userId?: string;
  action?: string;
}

export function useAuditLogs(options: UseAuditLogsOptions = {}) {
  const { limit = 10, entityType, userId, action } = options;

  const { data: logs, isLoading, error, refetch } = useQuery({
    queryKey: ['audit-logs', { limit, entityType, userId, action }],
    queryFn: async () => {
      let query = supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (entityType) {
        query = query.eq('entity_type', entityType);
      }

      if (userId) {
        query = query.eq('user_id', userId);
      }

      if (action) {
        query = query.eq('action', action);
      }

      const { data: logsData, error } = await query;
      if (error) throw error;

      // Fetch profile names separately
      const userIds = [...new Set(logsData?.map(log => log.user_id).filter(Boolean))];
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('user_id, name')
          .in('user_id', userIds);

        const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);
        
        return logsData.map(log => ({
          ...log,
          profiles: log.user_id ? profilesMap.get(log.user_id) : undefined,
        })) as AuditLog[];
      }

      return logsData.map(log => ({ ...log, profiles: undefined })) as AuditLog[];
    },
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 30 * 1000, // Auto-refresh every 30 seconds
  });

  return {
    logs: logs || [],
    isLoading,
    error,
    refetch,
  };
}
