import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganization } from '@/contexts/OrganizationContext';
import { ClipboardList, CheckCircle2, Clock, TrendingUp } from 'lucide-react';

export default function SurveyStats() {
  const { language } = useLanguage();
  const { activeOrgId } = useOrganization();

  const { data, isLoading } = useQuery({
    queryKey: ['survey-stats', activeOrgId],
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
        .select('id')
        .in('created_by', userIds);

      const projectIds = projects?.map(p => p.id) || [];
      
      const { data: surveys } = await supabase
        .from('surveys')
        .select('id, status, is_active')
        .in('project_id', projectIds.length > 0 ? projectIds : ['00000000-0000-0000-0000-000000000000']);

      const { data: responses } = await supabase
        .from('survey_responses')
        .select('id, survey_id')
        .in('survey_id', surveys?.map(s => s.id) || ['00000000-0000-0000-0000-000000000000']);

      const totalSurveys = surveys?.length || 0;
      const activeSurveys = surveys?.filter(s => s.is_active).length || 0;
      const totalResponses = responses?.length || 0;
      const responseRate = totalSurveys > 0 ? (totalResponses / totalSurveys).toFixed(1) : 0;

      return {
        totalSurveys,
        activeSurveys,
        totalResponses,
        responseRate,
      };
    },
    enabled: !!activeOrgId,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5" />
          {language === 'en' ? 'Survey Analytics' : 'تحليلات الاستبيانات'}
        </CardTitle>
        <CardDescription>
          {language === 'en' ? 'Survey collection and response metrics' : 'مقاييس جمع الاستبيانات والردود'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </div>
        ) : data ? (
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ClipboardList className="h-4 w-4" />
                {language === 'en' ? 'Total Surveys' : 'إجمالي الاستبيانات'}
              </div>
              <p className="text-2xl font-bold">{data.totalSurveys}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-success" />
                {language === 'en' ? 'Active' : 'نشط'}
              </div>
              <p className="text-2xl font-bold text-success">{data.activeSurveys}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                {language === 'en' ? 'Responses' : 'الردود'}
              </div>
              <p className="text-2xl font-bold">{data.totalResponses}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {language === 'en' ? 'Avg Response Rate' : 'معدل الاستجابة'}
              </div>
              <p className="text-2xl font-bold">{data.responseRate}</p>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            {language === 'en' ? 'No survey data available' : 'لا توجد بيانات للاستبيانات'}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
