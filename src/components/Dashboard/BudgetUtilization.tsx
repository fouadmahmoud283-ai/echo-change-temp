import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganization } from '@/contexts/OrganizationContext';
import { DollarSign } from 'lucide-react';

export default function BudgetUtilization() {
  const { language } = useLanguage();
  const { activeOrgId } = useOrganization();

  const { data, isLoading } = useQuery({
    queryKey: ['budget-utilization', activeOrgId],
    queryFn: async () => {
      if (!activeOrgId) return null;

      const { data: orgProfiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      const userIds = orgProfiles?.map(p => p.user_id) || [];
      if (userIds.length === 0) return null;

      const { data: projects } = await supabase
        .from('projects')
        .select('id, budget, currency')
        .in('created_by', userIds);

      const projectIds = projects?.map(p => p.id) || [];
      
      const { data: expenses } = await supabase
        .from('financial_expenses')
        .select('amount, project_id')
        .in('project_id', projectIds.length > 0 ? projectIds : ['00000000-0000-0000-0000-000000000000']);

      const totalBudget = projects?.reduce((sum, p) => sum + (Number(p.budget) || 0), 0) || 0;
      const totalSpent = expenses?.reduce((sum, e) => sum + (Number(e.amount) || 0), 0) || 0;
      const utilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
      const currency = projects?.[0]?.currency || 'USD';

      return {
        totalBudget,
        totalSpent,
        utilization,
        currency,
        remaining: totalBudget - totalSpent,
      };
    },
    enabled: !!activeOrgId,
  });

  const formatCurrency = (amount: number, currency: string) => {
    if (amount >= 1000000) {
      return `${currency} ${(amount / 1000000).toFixed(2)}M`;
    } else if (amount >= 1000) {
      return `${currency} ${(amount / 1000).toFixed(2)}K`;
    }
    return `${currency} ${amount.toFixed(2)}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          {language === 'en' ? 'Budget Utilization' : 'استخدام الميزانية'}
        </CardTitle>
        <CardDescription>
          {language === 'en' ? 'Spending vs allocated budget' : 'الإنفاق مقابل الميزانية المخصصة'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : data ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {language === 'en' ? 'Allocated' : 'المخصص'}
                </span>
                <span className="font-medium">{formatCurrency(data.totalBudget, data.currency)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {language === 'en' ? 'Spent' : 'المنفق'}
                </span>
                <span className="font-medium text-primary">{formatCurrency(data.totalSpent, data.currency)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {language === 'en' ? 'Remaining' : 'المتبقي'}
                </span>
                <span className="font-medium text-success">{formatCurrency(data.remaining, data.currency)}</span>
              </div>
            </div>
            
            <Progress value={data.utilization} className="h-3" />
            
            <p className="text-center text-sm text-muted-foreground">
              {data.utilization.toFixed(1)}% {language === 'en' ? 'utilized' : 'مستخدم'}
            </p>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            {language === 'en' ? 'No budget data available' : 'لا توجد بيانات للميزانية'}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
