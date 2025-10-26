import { useSystemAdmin } from './useSystemAdmin';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface OrganizationRole {
  id: string;
  name: string;
  permissions: Record<string, boolean>;
  organization_id: string;
}

export function usePermissions() {
  const { user } = useAuth();
  const { isSystemAdmin, permissions: systemPermissions, isLoading: isLoadingSystem } = useSystemAdmin();

  // Fetch organization roles for the user
  const { data: orgRoles, isLoading: isLoadingOrg } = useQuery({
    queryKey: ['user-org-roles', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('*, organization_roles(*)')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data.map(ur => ur.organization_roles) as OrganizationRole[];
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const orgPermissions = (orgRoles || []).reduce((acc, role) => {
    return { ...acc, ...role.permissions };
  }, {} as Record<string, boolean>);

  // Check if user has a specific system permission
  const hasSystemPermission = (permission: string): boolean => {
    return systemPermissions[permission] === true;
  };

  // Check if user has a specific organization permission
  const hasOrgPermission = (permission: string, organizationId?: string): boolean => {
    if (organizationId) {
      const orgRole = orgRoles?.find(r => r.organization_id === organizationId);
      return orgRole?.permissions[permission] === true;
    }
    return orgPermissions[permission] === true;
  };

  // Check if user has ANY permission (system or org)
  const hasAnyPermission = (permission: string): boolean => {
    return hasSystemPermission(permission) || hasOrgPermission(permission);
  };

  return {
    isSystemAdmin,
    systemPermissions,
    orgPermissions,
    orgRoles: orgRoles || [],
    isLoading: isLoadingSystem || isLoadingOrg,
    hasSystemPermission,
    hasOrgPermission,
    hasAnyPermission,
  };
}
