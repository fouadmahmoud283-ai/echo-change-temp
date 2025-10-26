import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Organization {
  id: string;
  name: string;
  status: string;
  subscription_tier: string;
  max_users: number;
  max_projects: number;
  metadata: any;
  created_at: string;
  updated_at: string;
  users_count?: number;
  projects_count?: number;
}

interface CreateOrganizationData {
  name: string;
  status?: string;
  subscription_tier?: string;
  max_users?: number;
  max_projects?: number;
  metadata?: any;
}

interface UpdateOrganizationData extends Partial<CreateOrganizationData> {
  id: string;
}

export function useSystemOrganizations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all organizations with user and project counts
  const { data: organizations, isLoading, error, refetch } = useQuery({
    queryKey: ['system-organizations'],
    queryFn: async () => {
      const { data: orgs, error: orgsError } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false });

      if (orgsError) throw orgsError;
      
      // Fetch counts for each organization
      const orgsWithCounts = await Promise.all(
        (orgs || []).map(async (org) => {
          const [usersResult, projectsResult] = await Promise.all([
            supabase
              .from('profiles')
              .select('id', { count: 'exact', head: true })
              .eq('organization_id', org.id),
            supabase
              .from('projects')
              .select('id', { count: 'exact', head: true })
              .filter('created_by', 'in', `(select user_id from profiles where organization_id = '${org.id}')`)
          ]);

          return {
            ...org,
            users_count: usersResult.count || 0,
            projects_count: projectsResult.count || 0,
          } as Organization;
        })
      );

      return orgsWithCounts;
    },
  });

  // Get organization by ID
  const getOrganization = async (id: string) => {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Organization;
  };

  // Get organization stats (users and projects count)
  const getOrganizationStats = async (orgId: string) => {
    const [usersResult, projectsResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('organization_id', orgId),
      supabase
        .from('projects')
        .select('id', { count: 'exact', head: true })
        .eq('created_by', orgId), // Note: This might need adjustment based on your schema
    ]);

    return {
      usersCount: usersResult.count || 0,
      projectsCount: projectsResult.count || 0,
    };
  };

  // Create organization
  const createMutation = useMutation({
    mutationFn: async (data: CreateOrganizationData) => {
      const { data: newOrg, error } = await supabase
        .from('organizations')
        .insert({
          name: data.name,
          status: data.status || 'active',
          subscription_tier: data.subscription_tier || 'basic',
          max_users: data.max_users || 50,
          max_projects: data.max_projects || 100,
          metadata: data.metadata || {},
        })
        .select()
        .single();

      if (error) throw error;
      return newOrg;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-organizations'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-organizations'] });
      toast({
        title: 'Success',
        description: 'Organization created successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to create organization',
      });
    },
  });

  // Update organization
  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: UpdateOrganizationData) => {
      const { data: updatedOrg, error } = await supabase
        .from('organizations')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return updatedOrg;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-organizations'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-organizations'] });
      toast({
        title: 'Success',
        description: 'Organization updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update organization',
      });
    },
  });

  // Suspend/Activate organization
  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'active' | 'suspended' }) => {
      const { data, error } = await supabase
        .from('organizations')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['system-organizations'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-organizations'] });
      toast({
        title: 'Success',
        description: `Organization ${variables.status === 'active' ? 'activated' : 'suspended'} successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update organization status',
      });
    },
  });

  // Delete organization (soft delete by setting status to inactive)
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('organizations')
        .update({ status: 'inactive' })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-organizations'] });
      queryClient.invalidateQueries({ queryKey: ['system-stats-organizations'] });
      toast({
        title: 'Success',
        description: 'Organization deleted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to delete organization',
      });
    },
  });

  return {
    organizations: organizations || [],
    isLoading,
    error,
    refetch,
    getOrganization,
    getOrganizationStats,
    createOrganization: createMutation.mutate,
    updateOrganization: updateMutation.mutate,
    toggleStatus: toggleStatusMutation.mutate,
    deleteOrganization: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isToggling: toggleStatusMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
