import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganization } from '@/contexts/OrganizationContext';
import { Calendar, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow, differenceInDays } from 'date-fns';
import { Link } from 'react-router-dom';

export default function UpcomingDeadlines() {
  const { language } = useLanguage();
  const { activeOrgId } = useOrganization();

  const { data, isLoading } = useQuery({
    queryKey: ['upcoming-deadlines', activeOrgId],
    queryFn: async () => {
      if (!activeOrgId) return [];

      const { data: orgProfiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      const userIds = orgProfiles?.map(p => p.user_id) || [];
      if (userIds.length === 0) return [];

      const today = new Date();
      const in90Days = new Date();
      in90Days.setDate(today.getDate() + 90);

      const { data: projects } = await supabase
        .from('projects')
        .select('id, name, end_date, status')
        .in('created_by', userIds)
        .gte('end_date', today.toISOString().split('T')[0])
        .lte('end_date', in90Days.toISOString().split('T')[0])
        .neq('status', 'completed')
        .order('end_date', { ascending: true })
        .limit(5);

      return projects?.map(p => ({
        ...p,
        daysUntil: differenceInDays(new Date(p.end_date), today),
      })) || [];
    },
    enabled: !!activeOrgId,
  });

  const getUrgencyColor = (days: number): "default" | "destructive" | "outline" | "secondary" => {
    if (days <= 7) return 'destructive';
    if (days <= 30) return 'secondary';
    return 'default';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          {language === 'en' ? 'Upcoming Deadlines' : 'المواعيد النهائية القادمة'}
        </CardTitle>
        <CardDescription>
          {language === 'en' ? 'Projects ending in the next 90 days' : 'المشاريع المنتهية في ال90 يوم القادمة'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : data && data.length > 0 ? (
          <div className="space-y-4">
            {data.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className={`p-2 rounded ${
                  project.daysUntil <= 7 ? 'bg-destructive/10' :
                  project.daysUntil <= 30 ? 'bg-warning/10' :
                  'bg-primary/10'
                }`}>
                  {project.daysUntil <= 7 && <AlertTriangle className="h-5 w-5 text-destructive" />}
                  {project.daysUntil > 7 && <Calendar className="h-5 w-5 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{project.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' ? 'Ends in' : 'ينتهي في'} {project.daysUntil} {language === 'en' ? 'days' : 'يوم'}
                  </p>
                </div>
                <Badge variant={getUrgencyColor(project.daysUntil)}>
                  {new Date(project.end_date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Badge>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            {language === 'en' ? 'No upcoming deadlines' : 'لا توجد مواعيد نهائية قادمة'}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
