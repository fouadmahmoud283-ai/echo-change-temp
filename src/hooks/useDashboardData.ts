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

      // Step 1: Get all user IDs in the organization
      const { data: orgProfiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      if (profilesError) throw profilesError;

      const userIds = orgProfiles?.map(p => p.user_id) || [];

      if (userIds.length === 0) {
        return {
          totalProjects: 0,
          activeProjects: 0,
          totalBeneficiaries: 0,
          totalTeamMembers: orgProfiles?.length || 0,
          reportsGenerated: 0,
          totalBudget: 0,
          currency: 'USD',
        };
      }

      // Step 2: Fetch all projects for users in the organization
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id, status, budget, currency, created_by')
        .in('created_by', userIds);

      if (projectsError) throw projectsError;

      const projectIds = projects?.map(p => p.id) || [];

      // Step 3: Fetch beneficiaries for those projects
      const { data: beneficiaries, error: beneficiariesError } = await supabase
        .from('beneficiaries')
        .select('count, project_id')
        .in('project_id', projectIds.length > 0 ? projectIds : ['00000000-0000-0000-0000-000000000000']);

      if (beneficiariesError) throw beneficiariesError;

      // Step 4: Fetch reports for those projects
      const { data: reports, error: reportsError } = await supabase
        .from('reports')
        .select('status, project_id')
        .in('project_id', projectIds.length > 0 ? projectIds : ['00000000-0000-0000-0000-000000000000']);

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
        totalTeamMembers: orgProfiles?.length || 0,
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
      
      // Get user IDs in the organization
      const { data: orgProfiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      const userIds = orgProfiles?.map(p => p.user_id) || [];
      if (userIds.length === 0) return [];

      // Get projects for those users
      const { data, error } = await supabase
        .from('projects')
        .select('sdgs, created_by')
        .in('created_by', userIds);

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
      
      // Get user IDs in the organization
      const { data: orgProfiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      const userIds = orgProfiles?.map(p => p.user_id) || [];
      if (userIds.length === 0) return [];

      // Get projects for those users
      const { data: projects } = await supabase
        .from('projects')
        .select('id, created_by')
        .in('created_by', userIds);

      const projectIds = projects?.map(p => p.id) || [];
      if (projectIds.length === 0) return [];

      // Get beneficiaries for those projects
      const { data, error } = await supabase
        .from('beneficiaries')
        .select('category, count, project_id')
        .in('project_id', projectIds);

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

      // Get user IDs in the organization
      const { data: orgProfiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      const userIds = orgProfiles?.map(p => p.user_id) || [];
      if (userIds.length === 0) return [];

      // Fetch recent projects
      const { data: recentProjects } = await supabase
        .from('projects')
        .select('id, name, created_at, created_by')
        .in('created_by', userIds)
        .order('created_at', { ascending: false })
        .limit(5);

      // Fetch actor names for projects
      const projectCreatorIds = recentProjects?.map(p => p.created_by).filter(Boolean) || [];
      const { data: projectCreators } = await supabase
        .from('profiles')
        .select('user_id, name')
        .in('user_id', projectCreatorIds);

      const projectCreatorMap = new Map(projectCreators?.map(p => [p.user_id, p.name]));

      recentProjects?.forEach(p => {
        activities.push({
          id: p.id,
          type: 'project_created',
          title: 'New project created',
          actor: projectCreatorMap.get(p.created_by!) || 'Unknown',
          timestamp: p.created_at,
          projectName: p.name,
        });
      });

      // Get project IDs for reports
      const { data: projects } = await supabase
        .from('projects')
        .select('id, created_by')
        .in('created_by', userIds);

      const projectIds = projects?.map(p => p.id) || [];

      if (projectIds.length > 0) {
        // Fetch recent reports
        const { data: recentReports } = await supabase
          .from('reports')
          .select('id, name, created_at, created_by, status, project_id')
          .in('project_id', projectIds)
          .eq('status', 'published')
          .order('created_at', { ascending: false })
          .limit(5);

        // Fetch actor names and project names for reports
        const reportCreatorIds = recentReports?.map(r => r.created_by).filter(Boolean) || [];
        const reportProjectIds = recentReports?.map(r => r.project_id).filter(Boolean) || [];
        
        const { data: reportCreators } = await supabase
          .from('profiles')
          .select('user_id, name')
          .in('user_id', reportCreatorIds);

        const { data: reportProjects } = await supabase
          .from('projects')
          .select('id, name')
          .in('id', reportProjectIds);

        const reportCreatorMap = new Map(reportCreators?.map(p => [p.user_id, p.name]));
        const reportProjectMap = new Map(reportProjects?.map(p => [p.id, p.name]));

        recentReports?.forEach(r => {
          activities.push({
            id: r.id,
            type: 'report_published',
            title: 'Report published',
            actor: reportCreatorMap.get(r.created_by!) || 'Unknown',
            timestamp: r.created_at,
            projectName: reportProjectMap.get(r.project_id),
          });
        });
      }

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
