import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganization } from '@/contexts/OrganizationContext';
import { toast } from '@/hooks/use-toast';

export interface Role {
  id: string;
  name: string;
  permissions: Record<string, any>;
  created_at: string;
}

export interface TeamMember {
  id: string;
  project_id: string;
  user_id: string;
  role_id: string;
  joined_at: string;
  role: Role;
  profile?: {
    name: string;
  };
}

export interface AddTeamMemberData {
  user_id: string;
  role_id: string;
}

export function useTeam(projectId: string) {
  const { user } = useAuth();
  const { activeOrgId } = useOrganization();
  const queryClient = useQueryClient();

  // Fetch team members
  const { data: teamMembers = [], isLoading, error } = useQuery({
    queryKey: ['team', projectId, activeOrgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_team')
        .select(`
          *,
          role:roles(*),
          profile:profiles(name)
        `)
        .eq('project_id', projectId)
        .order('joined_at', { ascending: true });

      if (error) throw error;
      return data as TeamMember[];
    },
    enabled: !!user && !!projectId && !!activeOrgId
  });

  // Fetch available roles
  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .order('name');

      if (error) throw error;
      return data as Role[];
    },
    enabled: !!user
  });

  // Fetch available users from organization only
  const { data: availableUsers = [] } = useQuery({
    queryKey: ['organization-profiles', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      // First get the current user's organization
      const { data: currentUserProfile, error: profileError } = await supabase
        .from('profiles')
        .select('organization_id')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      // Then get all users from the same organization
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, name')
        .eq('organization_id', currentUserProfile.organization_id)
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      return data;
    },
    enabled: !!user
  });

  // Add team member mutation
  const addTeamMember = useMutation({
    mutationFn: async (memberData: AddTeamMemberData) => {
      const { data, error } = await supabase
        .from('project_team')
        .insert({
          project_id: projectId,
          user_id: memberData.user_id,
          role_id: memberData.role_id
        })
        .select(`
          *,
          role:roles(*),
          profile:profiles(name)
        `)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team', projectId, activeOrgId] });
      toast({
        title: "Team member added",
        description: "The team member has been successfully added to the project."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error adding team member",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Update team member role mutation
  const updateTeamMemberRole = useMutation({
    mutationFn: async ({ memberId, roleId }: { memberId: string; roleId: string }) => {
      const { data, error } = await supabase
        .from('project_team')
        .update({ role_id: roleId })
        .eq('id', memberId)
        .select(`
          *,
          role:roles(*),
          profile:profiles(name)
        `)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team', projectId, activeOrgId] });
      toast({
        title: "Role updated",
        description: "The team member's role has been updated successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating role",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Remove team member mutation
  const removeTeamMember = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from('project_team')
        .delete()
        .eq('id', memberId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team', projectId, activeOrgId] });
      toast({
        title: "Team member removed",
        description: "The team member has been removed from the project."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error removing team member",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    teamMembers,
    roles,
    availableUsers,
    isLoading,
    error,
    addTeamMember,
    updateTeamMemberRole,
    removeTeamMember
  };
}