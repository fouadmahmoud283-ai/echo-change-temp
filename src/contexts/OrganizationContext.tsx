import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSystemAdmin } from '@/hooks/useSystemAdmin';
import { useProfile } from '@/hooks/useProfile';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface Organization {
  id: string;
  name: string;
  status: string;
}

interface OrganizationContextType {
  selectedOrgId: string | null;
  userOrgId: string | null;
  activeOrgId: string | null;
  isSystemAdmin: boolean;
  organizations: Organization[];
  isLoading: boolean;
  setSelectedOrganization: (orgId: string | null) => void;
  clearSelection: () => void;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

const STORAGE_KEY = 'systemAdminSelectedOrg';

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const { isSystemAdmin, isLoading: isLoadingAdmin } = useSystemAdmin();
  const { profile, isLoading: isLoadingProfile } = useProfile();
  const [selectedOrgId, setSelectedOrgIdState] = useState<string | null>(() => {
    // Load from localStorage on mount
    return localStorage.getItem(STORAGE_KEY);
  });

  const userOrgId = profile?.organization_id || null;

  // Fetch all organizations if user is system admin
  const { data: organizations = [], isLoading: isLoadingOrgs } = useQuery({
    queryKey: ['organizations-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('organizations')
        .select('id, name, status')
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      return data as Organization[];
    },
    enabled: isSystemAdmin,
  });

  // Clear selection if user is not system admin
  useEffect(() => {
    if (!isSystemAdmin && selectedOrgId) {
      setSelectedOrgIdState(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [isSystemAdmin, selectedOrgId]);

  // Determine the active organization ID
  const activeOrgId = isSystemAdmin && selectedOrgId ? selectedOrgId : userOrgId;

  const setSelectedOrganization = (orgId: string | null) => {
    if (!isSystemAdmin) {
      console.error('Only System Admins can switch organizations');
      return;
    }

    setSelectedOrgIdState(orgId);
    if (orgId) {
      localStorage.setItem(STORAGE_KEY, orgId);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const clearSelection = () => {
    setSelectedOrganization(null);
  };

  const isLoading = isLoadingAdmin || isLoadingProfile || (isSystemAdmin && isLoadingOrgs);

  return (
    <OrganizationContext.Provider
      value={{
        selectedOrgId,
        userOrgId,
        activeOrgId,
        isSystemAdmin,
        organizations,
        isLoading,
        setSelectedOrganization,
        clearSelection,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
}
