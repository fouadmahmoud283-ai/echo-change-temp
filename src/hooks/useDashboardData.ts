import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganization } from '@/contexts/OrganizationContext';

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalBeneficiaries: number;
  totalTeamMembers: number;
  reportsGenerated: number;
  totalBudget: number;
  currency: string;
}

export interface ActivityItem {
  id: string;
  type: 'project_created' | 'team_added' | 'indicator_updated' | 'report_published';
  title: string;
  actor: string;
  timestamp: string;
  projectName?: string;
}

export interface ProjectBySDG {
  sdg: string;
  count: number;
}

export interface BeneficiaryByCategory {
  category: string;
  count: number;
}

export const useDashboardData = () => {
  const { user } = useAuth();
  const { activeOrgId } = useOrganization();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats', activeOrgId],
    queryFn: async (): Promise<DashboardStats> => {
      if (!activeOrgId) return {
        totalProjects: 0,
        activeProjects: 0,
        totalBeneficiaries: 0,
        totalTeamMembers: 0,
        reportsGenerated: 0,
        totalBudget: 0,
        currency: 'USD',
      };

      // Fetch all projects for the organization
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select(`
          status,
          budget,
          currency,
          profiles!projects_created_by_fkey(organization_id)
        `)
        .eq('profiles.organization_id', activeOrgId);

      if (projectsError) throw projectsError;

      // Fetch all beneficiaries
      const { data: beneficiaries, error: beneficiariesError } = await supabase
        .from('beneficiaries')
        .select('count');

      if (beneficiariesError) throw beneficiariesError;

      // Fetch organization members
      const { data: teamMembers, error: teamError } = await supabase
        .from('profiles')
        .select('id')
        .eq('organization_id', activeOrgId);

      if (teamError) throw teamError;

      // Fetch reports
      const { data: reports, error: reportsError } = await supabase
        .from('reports')
        .select('status');

      if (reportsError) throw reportsError;

      const totalBeneficiaries = beneficiaries?.reduce((sum, b) => sum + (b.count || 0), 0) || 0;
      const activeProjects = projects?.filter(p => p.status === 'active').length || 0;
      const publishedReports = reports?.filter(r => r.status === 'published').length || 0;
      const totalBudget = projects?.reduce((sum, p) => sum + (Number(p.budget) || 0), 0) || 0;
      const currency = projects?.[0]?.currency || 'USD';

      return {
        totalProjects: projects?.length || 0,
        activeProjects,
        totalBeneficiaries,
        totalTeamMembers: teamMembers?.length || 0,
        reportsGenerated: publishedReports,
        totalBudget,
        currency,
      };
    },
    enabled: !!user && !!activeOrgId,
  });

  const { data: projectsBySDG, isLoading: sdgLoading } = useQuery({
    queryKey: ['dashboard-projects-by-sdg', activeOrgId],
    queryFn: async (): Promise<ProjectBySDG[]> => {
      if (!activeOrgId) return [];
      
      const { data, error } = await supabase
        .from('projects')
        .select(`
          sdgs,
          profiles!projects_created_by_fkey(organization_id)
        `)
        .eq('profiles.organization_id', activeOrgId);

      if (error) throw error;

      const sdgCounts: Record<string, number> = {};
      data?.forEach(project => {
        project.sdgs?.forEach((sdg) => {
          const sdgString = String(sdg);
          sdgCounts[sdgString] = (sdgCounts[sdgString] || 0) + 1;
        });
      });

      return Object.entries(sdgCounts)
        .map(([sdg, count]) => ({ sdg, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8); // Top 8 SDGs
    },
    enabled: !!user && !!activeOrgId,
  });

  const { data: beneficiariesByCategory, isLoading: beneficiariesLoading } = useQuery({
    queryKey: ['dashboard-beneficiaries-by-category', activeOrgId],
    queryFn: async (): Promise<BeneficiaryByCategory[]> => {
      if (!activeOrgId) return [];
      
      const { data, error } = await supabase
        .from('beneficiaries')
        .select(`
          category,
          count,
          projects!beneficiaries_project_id_fkey(
            id,
            profiles!projects_created_by_fkey(organization_id)
          )
        `)
        .eq('projects.profiles.organization_id', activeOrgId);

      if (error) throw error;

      const categoryCounts: Record<string, number> = {};
      data?.forEach(b => {
        const category = b.category || 'Other';
        categoryCounts[category] = (categoryCounts[category] || 0) + (b.count || 0);
      });

      return Object.entries(categoryCounts)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);
    },
    enabled: !!user && !!activeOrgId,
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['dashboard-recent-activity', activeOrgId],
    queryFn: async (): Promise<ActivityItem[]> => {
      if (!activeOrgId) return [];
      
      const activities: ActivityItem[] = [];

      // Fetch recent projects
      const { data: recentProjects } = await supabase
        .from('projects')
        .select(`
          id,
          name,
          created_at,
          created_by,
          profiles!projects_created_by_fkey(name, organization_id)
        `)
        .eq('profiles.organization_id', activeOrgId)
        .order('created_at', { ascending: false })
        .limit(5);

      recentProjects?.forEach(p => {
        activities.push({
          id: p.id,
          type: 'project_created',
          title: 'New project created',
          actor: (p.profiles as any)?.name || 'Unknown',
          timestamp: p.created_at,
          projectName: p.name,
        });
      });

      // Fetch recent reports
      const { data: recentReports } = await supabase
        .from('reports')
        .select(`
          id,
          name,
          created_at,
          created_by,
          profiles!reports_created_by_fkey(name),
          projects!reports_project_id_fkey(
            name,
            profiles!projects_created_by_fkey(organization_id)
          )
        `)
        .eq('projects.profiles.organization_id', activeOrgId)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(5);

      recentReports?.forEach(r => {
        activities.push({
          id: r.id,
          type: 'report_published',
          title: 'Report published',
          actor: (r.profiles as any)?.name || 'Unknown',
          timestamp: r.created_at,
          projectName: (r.projects as any)?.name,
        });
      });

      // Sort by timestamp and limit
      return activities
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 10);
    },
    enabled: !!user && !!activeOrgId,
  });

  return {
    stats,
    statsLoading,
    projectsBySDG,
    sdgLoading,
    beneficiariesByCategory,
    beneficiariesLoading,
    recentActivity,
    activityLoading,
  };
};
