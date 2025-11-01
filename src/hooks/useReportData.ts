import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { SavedReport } from './useSavedReports';

interface LogframeItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  parent_id?: string;
  linked_indicator_id?: string;
  linked_indicator_name?: string;
  means_of_verification?: string;
}

interface LogframeItemWithChildren extends LogframeItem {
  children?: LogframeItemWithChildren[];
}

export interface ReportData {
  project: {
    id: string;
    name: string;
    description?: string;
    start_date: string;
    end_date: string;
    status: string;
    budget?: number;
    currency?: string;
    sdgs?: string[];
  };
  beneficiaries: {
    total: number;
    byCategory: Array<{ category: string; count: number }>;
    byLocation: Array<{ location: string; count: number }>;
  };
  indicators: Array<{
    id: string;
    name: string;
    type: string;
    target_value?: string;
    actual_value?: string;
    unit?: string;
    progress: number;
  }>;
  logframe: {
    summary: {
      goals: number;
      outcomes: number;
      outputs: number;
      activities: number;
    };
    items: LogframeItem[];
    hierarchy: LogframeItemWithChildren[];
  };
  surveys: {
    total: number;
    responses: number;
    completionRate: number;
  };
  team: {
    total: number;
    byRole: Array<{ role: string; count: number }>;
  };
  financials: {
    totalBudget: number;
    totalExpenses: number;
    totalIncome: number;
    remainingBudget: number;
    budgetUtilization: number;
    expensesByCategory: Array<{ category: string; amount: number }>;
    incomeBySource: Array<{ source: string; amount: number }>;
    monthlyTrend: Array<{ month: string; expenses: number; income: number }>;
  };
}

export const useReportData = (projectId: string, filters?: SavedReport['filters']) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['reportData', projectId, filters],
    queryFn: async (): Promise<ReportData> => {
      try {
        // Fetch project data
        const { data: project, error: projectError } = await supabase
          .from('projects')
          .select('*')
          .eq('id', projectId)
          .single();

        if (projectError) {
          console.error('Error fetching project:', projectError);
          throw projectError;
        }

      // Fetch beneficiaries data with filters
      let beneficiariesQuery = supabase
        .from('beneficiaries')
        .select('*')
        .eq('project_id', projectId);

      if (filters?.beneficiaries?.length) {
        beneficiariesQuery = beneficiariesQuery.in('id', filters.beneficiaries);
      }

      const { data: beneficiaries, error: beneficiariesError } = await beneficiariesQuery;
      if (beneficiariesError) throw beneficiariesError;

      // Fetch indicators data with filters
      let indicatorsQuery = supabase
        .from('indicators')
        .select('*')
        .eq('project_id', projectId);

      if (filters?.indicators?.length) {
        indicatorsQuery = indicatorsQuery.in('id', filters.indicators);
      }

      const { data: indicators, error: indicatorsError } = await indicatorsQuery;
      if (indicatorsError) throw indicatorsError;

      // Fetch logframe data with indicator names
      const { data: logframe, error: logframeError } = await supabase
        .from('logframe')
        .select(`
          *,
          indicators!logframe_linked_indicator_id_fkey(name)
        `)
        .eq('project_id', projectId)
        .order('type')
        .order('order_index');

      if (logframeError) throw logframeError;

      // Fetch surveys data
      let surveysQuery = supabase
        .from('surveys')
        .select(`
          *,
          survey_responses!fk_survey_responses_survey(*)
        `)
        .eq('project_id', projectId);

      if (filters?.surveys?.length) {
        surveysQuery = surveysQuery.in('id', filters.surveys);
      }

      const { data: surveys, error: surveysError } = await surveysQuery;
      if (surveysError) throw surveysError;

      // Fetch team data
      const { data: teamMembers, error: teamError } = await supabase
        .from('project_team')
        .select('*')
        .eq('project_id', projectId);

      if (teamError) {
        console.error('Error fetching team members:', teamError);
        throw teamError;
      }

      // Fetch roles separately to avoid PostgREST relationship issues
      const roleIds = [...new Set(teamMembers?.map(tm => tm.role_id).filter(Boolean))];
      let rolesMap = new Map();

      if (roleIds.length > 0) {
        const { data: rolesData, error: rolesError } = await supabase
          .from('roles')
          .select('id, name')
          .in('id', roleIds);

        if (rolesError) {
          console.error('Error fetching roles:', rolesError);
          throw rolesError;
        }

        rolesMap = new Map(rolesData?.map(r => [r.id, r.name]));
      }

      // Enrich team members with role names
      const enrichedTeamMembers = teamMembers?.map(tm => ({
        ...tm,
        roles: { name: rolesMap.get(tm.role_id) || 'Unknown' }
      }));

      // Fetch financial expenses
      const { data: expenses, error: expensesError } = await supabase
        .from('financial_expenses')
        .select('*')
        .eq('project_id', projectId);

      if (expensesError) throw expensesError;

      // Fetch financial income
      const { data: income, error: incomeError } = await supabase
        .from('financial_income')
        .select('*')
        .eq('project_id', projectId);

      if (incomeError) throw incomeError;

      // Process and aggregate the data
      const totalBeneficiaries = beneficiaries?.reduce((sum, b) => sum + (b.count || 0), 0) || 0;
      
      const beneficiariesByCategory = beneficiaries?.reduce((acc, b) => {
        if (b.category) {
          const existing = acc.find(item => item.category === b.category);
          if (existing) {
            existing.count += b.count || 0;
          } else {
            acc.push({ category: b.category, count: b.count || 0 });
          }
        }
        return acc;
      }, [] as Array<{ category: string; count: number }>) || [];

      const beneficiariesByLocation = beneficiaries?.reduce((acc, b) => {
        if (b.location) {
          const existing = acc.find(item => item.location === b.location);
          if (existing) {
            existing.count += b.count || 0;
          } else {
            acc.push({ location: b.location, count: b.count || 0 });
          }
        }
        return acc;
      }, [] as Array<{ location: string; count: number }>) || [];

      const processedIndicators = indicators?.map(indicator => {
        const target = parseFloat(indicator.target_value || '0');
        const actual = parseFloat(indicator.actual_value || '0');
        const progress = target > 0 ? Math.round((actual / target) * 100) : 0;

        return {
          id: indicator.id,
          name: indicator.name,
          type: indicator.type,
          target_value: indicator.target_value,
          actual_value: indicator.actual_value,
          unit: indicator.unit,
          progress,
        };
      }) || [];

      // Process logframe items
      const logframeItems: LogframeItem[] = logframe?.map(item => ({
        id: item.id,
        type: item.type,
        name: item.name,
        description: item.description,
        parent_id: item.parent_id,
        linked_indicator_id: item.linked_indicator_id,
        linked_indicator_name: (item.indicators as any)?.name,
      })) || [];

      // Build logframe hierarchy
      const buildHierarchy = (items: LogframeItem[], parentId: string | null = null): LogframeItemWithChildren[] => {
        return items
          .filter(item => item.parent_id === parentId)
          .map(item => ({
            ...item,
            children: buildHierarchy(items, item.id)
          }));
      };

      const logframeHierarchy = buildHierarchy(logframeItems, null);

    const logframeStats = {
      summary: {
        goals: logframe?.filter(l => l.type.toLowerCase() === 'goal').length || 0,
        outcomes: logframe?.filter(l => l.type.toLowerCase() === 'outcome').length || 0,
        outputs: logframe?.filter(l => l.type.toLowerCase() === 'output').length || 0,
        activities: logframe?.filter(l => l.type.toLowerCase() === 'activity').length || 0,
      },
      items: logframeItems,
      hierarchy: logframeHierarchy,
    };

      const totalSurveys = surveys?.length || 0;
      const totalResponses = surveys?.reduce((sum, s) => sum + (s.survey_responses?.length || 0), 0) || 0;
      const completionRate = totalSurveys > 0 ? Math.round((totalResponses / totalSurveys) * 100) : 0;

      const teamByRole = enrichedTeamMembers?.reduce((acc, member) => {
        const roleName = (member.roles as any)?.name || 'Unknown';
        const existing = acc.find(item => item.role === roleName);
        if (existing) {
          existing.count += 1;
        } else {
          acc.push({ role: roleName, count: 1 });
        }
        return acc;
      }, [] as Array<{ role: string; count: number }>) || [];

      // Process financial data
      const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount || 0), 0) || 0;
      const totalIncome = income?.reduce((sum, i) => sum + Number(i.amount || 0), 0) || 0;
      const totalBudget = project.budget ? Number(project.budget) : 0;
      const remainingBudget = totalBudget - totalExpenses + totalIncome;
      const budgetUtilization = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

      const expensesByCategory = expenses?.reduce((acc, e) => {
        const existing = acc.find(item => item.category === e.category);
        if (existing) {
          existing.amount += Number(e.amount || 0);
        } else {
          acc.push({ category: e.category, amount: Number(e.amount || 0) });
        }
        return acc;
      }, [] as Array<{ category: string; amount: number }>) || [];

      const incomeBySource = income?.reduce((acc, i) => {
        const existing = acc.find(item => item.source === i.source);
        if (existing) {
          existing.amount += Number(i.amount || 0);
        } else {
          acc.push({ source: i.source, amount: Number(i.amount || 0) });
        }
        return acc;
      }, [] as Array<{ source: string; amount: number }>) || [];

      // Monthly trend (last 6 months)
      const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - (5 - i));
        const monthStr = date.toISOString().slice(0, 7); // YYYY-MM
        
        const monthExpenses = expenses?.filter(e => e.date?.startsWith(monthStr))
          .reduce((sum, e) => sum + Number(e.amount || 0), 0) || 0;
        
        const monthIncome = income?.filter(i => i.date?.startsWith(monthStr))
          .reduce((sum, i) => sum + Number(i.amount || 0), 0) || 0;

        return {
          month: date.toLocaleDateString('en', { month: 'short', year: 'numeric' }),
          expenses: monthExpenses,
          income: monthIncome
        };
      });

      return {
        project: {
          id: project.id,
          name: project.name,
          description: project.description,
          start_date: project.start_date,
          end_date: project.end_date,
          status: project.status,
          budget: project.budget,
          currency: project.currency,
          sdgs: project.sdgs?.map(String) || [],
        },
        beneficiaries: {
          total: totalBeneficiaries,
          byCategory: beneficiariesByCategory,
          byLocation: beneficiariesByLocation,
        },
        indicators: processedIndicators,
        logframe: logframeStats,
        surveys: {
          total: totalSurveys,
          responses: totalResponses,
          completionRate,
        },
        team: {
          total: enrichedTeamMembers?.length || 0,
          byRole: teamByRole,
        },
        financials: {
          totalBudget,
          totalExpenses,
          totalIncome,
          remainingBudget,
          budgetUtilization,
          expensesByCategory,
          incomeBySource,
          monthlyTrend,
        },
      };
      } catch (error) {
        console.error('Error in useReportData:', error);
        throw error;
      }
    },
    enabled: !!user && !!projectId,
  });
};