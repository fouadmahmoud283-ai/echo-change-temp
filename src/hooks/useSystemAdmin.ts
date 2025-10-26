import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface SystemRole {
  id: string;
  name: string;
  description: string | null;
  permissions: Record<string, boolean>;
}

export interface SystemUserRole {
  id: string;
  user_id: string;
  system_role_id: string;
  assigned_at: string;
  system_roles: SystemRole;
}

export function useSystemAdmin() {
  const { user } = useAuth();

  // Check if user is system admin using server-side function
  const { data: isSystemAdmin, isLoading: isCheckingAdmin, error: adminError } = useQuery({
    queryKey: ['is-system-admin', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;
      
      const { data, error } = await supabase.rpc('is_system_admin', {
        check_user_id: user.id
      });
      
      if (error) throw error;
      return data as boolean;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch system role details if user is admin
  const { data: systemRole, isLoading: isLoadingRole } = useQuery({
    queryKey: ['system-role', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('system_user_roles')
        .select('*, system_roles(*)')
        .eq('user_id', user.id)
        .single();
      
      if (error) throw error;
      return data as SystemUserRole;
    },
    enabled: !!user?.id && isSystemAdmin === true,
    staleTime: 5 * 60 * 1000,
  });

  const permissions = systemRole?.system_roles?.permissions || {};

  return {
    isSystemAdmin: isSystemAdmin || false,
    isLoading: isCheckingAdmin || isLoadingRole,
    systemRole: systemRole?.system_roles || null,
    permissions,
    error: adminError,
    hasPermission: (permission: string) => permissions[permission] === true,
  };
}
