import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SystemUser {
  user_id: string;
  name: string;
  role: string;
  organization_id: string | null;
  organization: string | null;
  status: string;
  phone: string | null;
  job_title: string | null;
  language_preference: string;
  created_at: string;
  profiles?: {
    email?: string;
  };
  organizations?: {
    name: string;
  };
  system_user_roles?: Array<{
    system_roles: {
      name: string;
      id: string;
    };
  }>;
  user_roles?: Array<{
    organization_roles: {
      name: string;
      id: string;
    };
  }>;
}

interface AssignSystemRoleData {
  user_id: string;
  system_role_id: string;
}

interface UpdateUserStatusData {
  user_id: string;
  status: string;
}

export function useSystemUsers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all users with their organizations and roles
  const { data: users, isLoading, error, refetch } = useQuery({
    queryKey: ['system-users'],
    queryFn: async () => {
      // Fetch profiles with organizations
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          user_id,
          name,
          role,
          organization_id,
          organization,
          status,
          phone,
          job_title,
          language_preference,
          created_at,
          organizations:organization_id (
            name
          )
        `)
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch system roles for all users
      const { data: systemRolesData } = await supabase
        .from('system_user_roles')
        .select(`
          user_id,
          system_roles (
            id,
            name
          )
        `);

      // Fetch organization roles for all users
      const { data: orgRolesData } = await supabase
        .from('user_roles')
        .select(`
          user_id,
          organization_roles (
            id,
            name
          )
        `);

      // Merge the data
      const usersWithRoles = profilesData.map((profile) => ({
        ...profile,
        system_user_roles: systemRolesData?.filter((sr) => sr.user_id === profile.user_id) || [],
        user_roles: orgRolesData?.filter((ur) => ur.user_id === profile.user_id) || [],
      }));

      return usersWithRoles as SystemUser[];
    },
  });

  // Get user details by ID
  const getUserDetails = async (userId: string) => {
    // Fetch profile with organization
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select(`
        *,
        organizations:organization_id (
          name,
          subscription_tier
        )
      `)
      .eq('user_id', userId)
      .single();

    if (profileError) throw profileError;

    // Fetch system roles
    const { data: systemRolesData } = await supabase
      .from('system_user_roles')
      .select(`
        id,
        system_roles (
          id,
          name,
          description
        )
      `)
      .eq('user_id', userId);

    // Fetch organization roles
    const { data: orgRolesData } = await supabase
      .from('user_roles')
      .select(`
        id,
        organization_roles (
          id,
          name,
          organization_id
        )
      `)
      .eq('user_id', userId);

    return {
      ...profileData,
      system_user_roles: systemRolesData || [],
      user_roles: orgRolesData || [],
    };
  };

  // Update user status (active, suspended, invited, etc.)
  const updateStatusMutation = useMutation({
    mutationFn: async ({ user_id, status }: UpdateUserStatusData) => {
      const { data, error } = await supabase
        .from('profiles')
        .update({ status })
        .eq('user_id', user_id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-users'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-users'] });
      toast({
        title: 'Success',
        description: 'User status updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update user status',
      });
    },
  });

  // Assign system role to user
  const assignSystemRoleMutation = useMutation({
    mutationFn: async ({ user_id, system_role_id }: AssignSystemRoleData) => {
      const { data, error } = await supabase
        .from('system_user_roles')
        .insert({
          user_id,
          system_role_id,
          assigned_by: (await supabase.auth.getUser()).data.user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-users'] });
      toast({
        title: 'Success',
        description: 'System role assigned successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to assign system role',
      });
    },
  });

  // Remove system role from user
  const removeSystemRoleMutation = useMutation({
    mutationFn: async (roleAssignmentId: string) => {
      const { error } = await supabase
        .from('system_user_roles')
        .delete()
        .eq('id', roleAssignmentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-users'] });
      toast({
        title: 'Success',
        description: 'System role removed successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to remove system role',
      });
    },
  });

  // Delete user via edge function (requires service role)
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('No active session');
      }

      const response = await fetch(
        `https://mwwnbwznfngtwnhnhepf.supabase.co/functions/v1/delete-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ userId }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete user');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-users'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-users'] });
      toast({
        title: 'Success',
        description: 'User deleted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to delete user',
      });
    },
  });

  // Invite user
  const inviteUserMutation = useMutation({
    mutationFn: async (inviteData: {
      email: string;
      name: string;
      organization_id: string;
      role: string;
      job_title?: string;
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('No active session');
      }

      const response = await fetch(
        `https://mwwnbwznfngtwnhnhepf.supabase.co/functions/v1/add-organization-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(inviteData),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to invite user');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-users'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-users'] });
      toast({
        title: 'Success',
        description: 'Invitation sent successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to send invitation',
      });
    },
  });

  // Fetch available system roles
  const { data: systemRoles } = useQuery({
    queryKey: ['system-roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_roles')
        .select('*')
        .order('name');

      if (error) throw error;
      return data;
    },
  });

  return {
    users: users || [],
    isLoading,
    error,
    refetch,
    getUserDetails,
    updateStatus: updateStatusMutation.mutate,
    assignSystemRole: assignSystemRoleMutation.mutate,
    removeSystemRole: removeSystemRoleMutation.mutate,
    deleteUser: deleteUserMutation.mutate,
    inviteUser: inviteUserMutation.mutate,
    systemRoles: systemRoles || [],
    isUpdatingStatus: updateStatusMutation.isPending,
    isAssigningRole: assignSystemRoleMutation.isPending,
    isRemovingRole: removeSystemRoleMutation.isPending,
    isDeletingUser: deleteUserMutation.isPending,
    isInvitingUser: inviteUserMutation.isPending,
  };
}
