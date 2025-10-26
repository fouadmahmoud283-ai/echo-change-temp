import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useSystemAdminSetup() {
  // Check if any system admins exist
  const { data: needsSetup, isLoading } = useQuery({
    queryKey: ['system-admin-setup-check'],
    queryFn: async () => {
      // Check if any system admin roles are assigned
      const { data: systemAdmins, error } = await supabase
        .from('system_user_roles')
        .select('id, system_roles!inner(name)')
        .eq('system_roles.name', 'System Admin')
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
