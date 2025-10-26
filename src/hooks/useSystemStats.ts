import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface OrganizationStats {
  total: number;
  active: number;
  suspended: number;
  inactive: number;
}

interface GrowthData {
  date: string;
  count: number;
}

interface TierDistribution {
  subscription_tier: string;
  count: number;
}

export function useSystemStats() {
  // Organizations count
  const { data: organizationStats, isLoading: loadingOrgs } = useQuery({
    queryKey: ['system-stats-organizations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('organizations')
        .select('status');
      
      if (error) throw error;
      
      const stats: OrganizationStats = {
        total: data.length,
        active: data.filter(o => o.status === 'active').length,
        suspended: data.filter(o => o.status === 'suspended').length,
        inactive: data.filter(o => o.status === 'inactive').length,
      };
      
      return stats;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Users count
  const { data: usersCount, isLoading: loadingUsers } = useQuery({
    queryKey: ['system-stats-users'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      
      if (error) throw error;
      return count || 0;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Projects count
  const { data: projectsCount, isLoading: loadingProjects } = useQuery({
    queryKey: ['system-stats-projects'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true });
      
      if (error) throw error;
      return count || 0;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Users growth (last 30 days)
  const { data: usersGrowth, isLoading: loadingGrowth } = useQuery({
    queryKey: ['system-stats-users-growth'],
    queryFn: async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('created_at')
        .gte('created_at', thirtyDaysAgo.toISOString());
      
      if (error) throw error;
      
      // Group by date
      const grouped = data.reduce((acc, profile) => {
        const date = new Date(profile.created_at).toISOString().split('T')[0];
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      return Object.entries(grouped).map(([date, count]) => ({
        date,
        count,
      })) as GrowthData[];
    },
    staleTime: 5 * 60 * 1000,
  });

  // Organizations by tier
  const { data: tierDistribution, isLoading: loadingTiers } = useQuery({
    queryKey: ['system-stats-tier-distribution'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('organizations')
        .select('subscription_tier');
      
      if (error) throw error;
      
      const grouped = data.reduce((acc, org) => {
        const tier = org.subscription_tier || 'basic';
        acc[tier] = (acc[tier] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      return Object.entries(grouped).map(([subscription_tier, count]) => ({
        subscription_tier,
        count,
      })) as TierDistribution[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = loadingOrgs || loadingUsers || loadingProjects || loadingGrowth || loadingTiers;

  return {
    organizationStats,
    usersCount,
    projectsCount,
    usersGrowth,
    tierDistribution,
    isLoading,
  };
}
