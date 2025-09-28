import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface OrganizationRole {
  id: string;
  name: string;
  permissions: Record<string, any>;
  organization_id: string;
  created_at: string;
}

export interface OrganizationUser {
  id: string;
  user_id: string;
  name: string;
  organization_id: string;
  status: 'active' | 'inactive' | 'invited';
  language_preference: string;
  created_at: string;
  updated_at: string;
  user_roles: {
    id: string;
    role: OrganizationRole;
  }[];
}

export interface AddUserData {
  name: string;
  email: string;
  role_id: string;
  language_preference: string;
}

export function useOrganizationTeam() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get user's organization
  const { data: userProfile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch organization users
  const { data: organizationUsers = [], isLoading, error } = useQuery({
    queryKey: ['organization-users', userProfile?.organization_id],
    queryFn: async () => {
      if (!userProfile?.organization_id) return [];
      
      // First get profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .eq('organization_id', userProfile.organization_id)
        .order('name');

      if (profilesError) throw profilesError;

      // Then get user roles for each profile
      const usersWithRoles = await Promise.all(
        profiles.map(async (profile) => {
          const { data: userRoles, error: rolesError } = await supabase
            .from('user_roles')
            .select(`
              id,
              role:organization_roles (*)
            `)
            .eq('user_id', profile.user_id);

          if (rolesError) throw rolesError;

          return {
            ...profile,
            user_roles: userRoles || []
          };
        })
      );

      return usersWithRoles as OrganizationUser[];
    },
    enabled: !!userProfile?.organization_id
  });

  // Fetch organization roles
  const { data: organizationRoles = [] } = useQuery({
    queryKey: ['organization-roles', userProfile?.organization_id],
    queryFn: async () => {
      if (!userProfile?.organization_id) return [];
      
      const { data, error } = await supabase
        .from('organization_roles')
        .select('*')
        .eq('organization_id', userProfile.organization_id)
        .order('name');

      if (error) throw error;
      return data as OrganizationRole[];
    },
    enabled: !!userProfile?.organization_id
  });

  // Add user mutation
  const addUser = useMutation({
    mutationFn: async (userData: AddUserData) => {
      if (!userProfile?.organization_id) throw new Error('No organization found');

      // First create auth user (this would typically involve invitation flow)
      // For now, we'll create a profile directly with invited status
      const { data: newProfile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          name: userData.name,
          organization_id: userProfile.organization_id,
          status: 'invited',
          language_preference: userData.language_preference,
          user_id: crypto.randomUUID() // Temporary - in real app this would come from auth
        })
        .select()
        .single();

      if (profileError) throw profileError;

      // Assign role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: newProfile.user_id,
          role_id: userData.role_id,
          assigned_by: user?.id
        });

      if (roleError) throw roleError;

      return newProfile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users'] });
      toast({
        title: "User added successfully",
        description: "The user has been added to your organization."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error adding user",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Update user role mutation
  const updateUserRole = useMutation({
    mutationFn: async ({ userId, roleId }: { userId: string; roleId: string }) => {
      // Remove existing roles
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      // Add new role
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role_id: roleId,
          assigned_by: user?.id
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users'] });
      toast({
        title: "Role updated",
        description: "The user's role has been updated successfully."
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

  // Update user status mutation
  const updateUserStatus = useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: 'active' | 'inactive' }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ status })
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users'] });
      toast({
        title: "Status updated",
        description: "The user's status has been updated successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating status",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Remove user mutation
  const removeUser = useMutation({
    mutationFn: async (userId: string) => {
      // Remove user roles first
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      // Remove profile
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users'] });
      toast({
        title: "User removed",
        description: "The user has been removed from your organization."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error removing user",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    organizationUsers,
    organizationRoles,
    userProfile,
    isLoading,
    error,
    addUser,
    updateUserRole,
    updateUserStatus,
    removeUser
  };
}