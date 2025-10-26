import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SystemRole {
  id: string;
  name: string;
  description: string | null;
  permissions: Record<string, boolean>;
  created_at: string;
  updated_at: string;
}

interface CreateRoleData {
  name: string;
  description?: string;
  permissions: Record<string, boolean>;
}

interface UpdateRoleData extends Partial<CreateRoleData> {
  id: string;
}

export function useSystemRoles() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all system roles
  const { data: roles, isLoading, error, refetch } = useQuery({
    queryKey: ['system-roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_roles')
        .select('*')
        .order('name');

      if (error) throw error;
      return data as SystemRole[];
    },
  });

  // Get role by ID with user count
  const getRoleDetails = async (roleId: string) => {
    const [roleResult, usersResult] = await Promise.all([
      supabase
        .from('system_roles')
        .select('*')
        .eq('id', roleId)
        .single(),
      supabase
        .from('system_user_roles')
        .select('user_id, profiles:user_id(name)')
        .eq('system_role_id', roleId),
    ]);

    if (roleResult.error) throw roleResult.error;

    return {
      role: roleResult.data as SystemRole,
      users: usersResult.data || [],
      userCount: usersResult.data?.length || 0,
    };
  };

  // Create role
  const createMutation = useMutation({
    mutationFn: async (data: CreateRoleData) => {
      const { data: newRole, error } = await supabase
        .from('system_roles')
        .insert({
          name: data.name,
          description: data.description || null,
          permissions: data.permissions,
        })
        .select()
        .single();

      if (error) throw error;
      return newRole;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-roles'] });
      toast({
        title: 'Success',
        description: 'Role created successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to create role',
      });
    },
  });

  // Update role
  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: UpdateRoleData) => {
      const { data: updatedRole, error } = await supabase
        .from('system_roles')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return updatedRole;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-roles'] });
      toast({
        title: 'Success',
        description: 'Role updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update role',
      });
    },
  });

  // Delete role
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // First check if role is assigned to any users
      const { count } = await supabase
        .from('system_user_roles')
        .select('*', { count: 'exact', head: true })
        .eq('system_role_id', id);

      if (count && count > 0) {
        throw new Error('Cannot delete role that is assigned to users');
      }

      const { error } = await supabase
        .from('system_roles')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-roles'] });
      toast({
        title: 'Success',
        description: 'Role deleted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to delete role',
      });
    },
  });

  return {
    roles: roles || [],
    isLoading,
    error,
    refetch,
    getRoleDetails,
    createRole: createMutation.mutate,
    updateRole: updateMutation.mutate,
    deleteRole: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
