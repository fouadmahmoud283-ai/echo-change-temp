import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useSystemAdminSetup() {
  // Check if any system admins exist
  const { data: needsSetup, isLoading } = useQuery({
    queryKey: ['system-admin-setup-check'],
    queryFn: async () => {
      // First, get the System Admin role ID
      const { data: systemRole, error: roleError } = await supabase
        .from('system_roles')
        .select('id')
        .eq('name', 'System Admin')
        .single();

      if (roleError) throw roleError;
      if (!systemRole) throw new Error('System Admin role not found');

      // Then check if any users have this role assigned
      const { data: systemAdmins, error } = await supabase
        .from('system_user_roles')
        .select('id')
        .eq('system_role_id', systemRole.id)
        .limit(1);

      if (error) throw error;
      
      // If no system admins exist, setup is needed
      return !systemAdmins || systemAdmins.length === 0;
    },
    staleTime: Infinity, // Only check once per session
  });

  return {
    needsSetup: needsSetup || false,
    isLoading,
  };
}
