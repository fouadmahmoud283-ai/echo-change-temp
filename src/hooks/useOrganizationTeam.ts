import { useState } from 'react';
import { invokeFn } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganization } from '@/contexts/OrganizationContext';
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
  invitation_sent_at?: string;
  invitation_expires_at?: string;
  invitation_resent_count?: number;
  user_roles: {
    id: string;
    role: OrganizationRole;
  }[];
  has_incomplete_setup?: boolean;
}

export interface AddUserData {
  name: string;
  email: string;
  role_id: string;
  project_ids: string[];
  language_preference: string;
}

export function useOrganizationTeam() {
  const { user } = useAuth();
  const { activeOrgId } = useOrganization();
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

  // Fetch organization users with optimized parallel queries
  const { data: organizationUsers = [], isLoading, error } = useQuery({
    queryKey: ['organization-users', activeOrgId],
    queryFn: async () => {
      if (!activeOrgId) return [];
      
      // First, get all profiles in the organization with invitation tracking fields
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*, invitation_sent_at, invitation_expires_at, invitation_resent_count')
        .eq('organization_id', activeOrgId)
        .order('name');

      if (profilesError) throw profilesError;
      if (!profiles) return [];

      // Get all user IDs from profiles
      const userIds = profiles.map(p => p.user_id);

      // Fetch all user_roles and organization_roles for these users in one query
      const { data: userRolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select(`
          id,
          user_id,
          role_id,
          organization_roles (
            id,
            name,
            permissions,
            organization_id,
            created_at
          )
        `)
        .in('user_id', userIds);

      if (rolesError) throw rolesError;

      // Filter roles that belong to current organization and create a map
      const userRolesMap = new Map<string, Array<{ id: string; role: OrganizationRole }>>();
      
      userRolesData?.forEach((ur: any) => {
        // Only include roles from the current organization
        if (ur.organization_roles?.organization_id === activeOrgId) {
          if (!userRolesMap.has(ur.user_id)) {
            userRolesMap.set(ur.user_id, []);
          }
          userRolesMap.get(ur.user_id)?.push({
            id: ur.id,
            role: ur.organization_roles as OrganizationRole
          });
        }
      });

      // Merge profiles with their roles
      const usersWithRoles: OrganizationUser[] = profiles
        .map((profile) => {
          const userRoles = userRolesMap.get(profile.user_id) || [];
          
          // Skip if essential data is missing
          if (!profile.name && !profile.user_id) {
            console.warn('Skipping profile with missing data:', profile);
            return null;
          }
          
          return {
            id: profile.id,
            user_id: profile.user_id,
            name: profile.name || `User ${profile.user_id.substring(0, 8)}`, // Fallback
            organization_id: profile.organization_id,
            status: (profile.status || 'active') as 'active' | 'inactive' | 'invited',
            language_preference: profile.language_preference,
            created_at: profile.created_at,
            updated_at: profile.updated_at,
            invitation_sent_at: profile.invitation_sent_at,
            invitation_expires_at: profile.invitation_expires_at,
            invitation_resent_count: profile.invitation_resent_count,
            user_roles: userRoles,
            // Flag users without roles (except invited users who haven't accepted yet)
            has_incomplete_setup: userRoles.length === 0 && profile.status !== 'invited'
          };
        })
        .filter(Boolean) as OrganizationUser[]; // Remove null entries

      return usersWithRoles;
    },
    enabled: !!activeOrgId
  });

  // Fetch organization roles
  const { data: organizationRoles = [] } = useQuery({
    queryKey: ['organization-roles', activeOrgId],
    queryFn: async () => {
      if (!activeOrgId) return [];
      
      const { data, error } = await supabase
        .from('organization_roles')
        .select('*')
        .eq('organization_id', activeOrgId)
        .order('name');

      if (error) throw error;
      return data as OrganizationRole[];
    },
    enabled: !!activeOrgId
  });

  // Add user mutation
  const addUser = useMutation({
    mutationFn: async (userData: AddUserData) => {
      if (!activeOrgId) throw new Error('No organization found');

      const { data, error } = await supabase.functions.invoke('add-organization-user', {
        body: {
          name: userData.name,
          email: userData.email,
          role_id: userData.role_id,
          project_ids: userData.project_ids,
          organization_id: activeOrgId,
          language_preference: userData.language_preference
        }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      return data.user;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
      queryClient.invalidateQueries({ queryKey: ['team'] });
      toast({
        title: "User added successfully",
        description: data.message || `${data.name} has been invited and assigned to projects.`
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
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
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
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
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
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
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

  // Cancel invitation mutation
  const cancelInvitation = useMutation({
    mutationFn: async (userId: string) => {
      // Log cancellation in history
      await supabase
        .from('invitation_history')
        .insert({
          user_id: userId,
          action: 'cancelled',
          performed_by: user?.id,
          metadata: { cancelled_at: new Date().toISOString() }
        });

      // Remove user roles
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

      // Delete auth user
      // Note: This requires service role which we don't have in client
      // The cleanup will happen via RLS cascade
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
      toast({
        title: "Invitation cancelled",
        description: "The invitation has been cancelled and removed."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error cancelling invitation",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Resend invitation mutation
  const resendInvitation = useMutation({
    mutationFn: async ({ userId, email, name }: { userId: string; email: string; name: string }) => {
      if (!userProfile?.organization_id) throw new Error('No organization found');

      const { data, error } = await supabase.functions.invoke('resend-invitation', {
        body: {
          user_id: userId,
          email,
          name,
          organization_id: userProfile.organization_id
        }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
      toast({
        title: "Invitation resent",
        description: "The invitation email has been sent again."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error resending invitation",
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
    removeUser,
    cancelInvitation,
    resendInvitation
  };
}