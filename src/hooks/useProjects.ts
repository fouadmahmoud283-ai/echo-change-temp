import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganization } from '@/contexts/OrganizationContext';
import type { Database } from '@/integrations/supabase/types';

type Project = Database['public']['Tables']['projects']['Row'];
type ProjectInsert = Database['public']['Tables']['projects']['Insert'];
type ProjectUpdate = Database['public']['Tables']['projects']['Update'];

export const useProjects = () => {
  const { user } = useAuth();
  const { activeOrgId } = useOrganization();
  const queryClient = useQueryClient();

  const { data: projects, isLoading, error } = useQuery({
    queryKey: ['projects', activeOrgId, user?.id],
    queryFn: async () => {
      if (!activeOrgId || !user?.id) return [];
      
      // First, get all user IDs in the organization
      const { data: orgUsers, error: usersError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      if (usersError) throw usersError;
      const userIds = orgUsers?.map(u => u.user_id) || [];

      if (userIds.length === 0) return [];

      // Get projects where current user is a team member
      const { data: userTeamProjects, error: teamError } = await supabase
        .from('project_team')
        .select('project_id')
        .eq('user_id', user.id);

      if (teamError) throw teamError;
      const teamProjectIds = userTeamProjects?.map(tp => tp.project_id) || [];

      // Build query to get projects created by org users OR user is member
      let query = supabase
        .from('projects')
        .select('*');

      // If user is in project teams, include those projects
      if (teamProjectIds.length > 0) {
        query = query.or(`created_by.in.(${userIds.join(',')}),id.in.(${teamProjectIds.join(',')})`);
      } else {
        // Otherwise, just get projects created by org users
        query = query.in('created_by', userIds);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      
      // Remove duplicates (if any)
      const uniqueProjects = Array.from(
        new Map(data.map(p => [p.id, p])).values()
      ) as Project[];
      
      return uniqueProjects;
    },
    enabled: !!user && !!activeOrgId,
  });

  const createProject = useMutation({
    mutationFn: async (project: ProjectInsert) => {
      const { data, error } = await supabase
        .from('projects')
        .insert([{ ...project, created_by: user?.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', activeOrgId, user?.id] });
    },
  });

  const updateProject = useMutation({
    mutationFn: async ({ id, ...updates }: ProjectUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', activeOrgId, user?.id] });
    },
  });

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
  };
};

export const useProject = (projectId: string) => {
  const { user } = useAuth();

  const { data: project, isLoading, error } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (error) throw error;
      return data as Project;
    },
    enabled: !!user && !!projectId,
  });

  return { project, isLoading, error };
};