import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganization } from '@/contexts/OrganizationContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const STATUS_COLORS = {
  planning: 'hsl(var(--info))',
  active: 'hsl(var(--success))',
  on_hold: 'hsl(var(--warning))',
  completed: 'hsl(var(--primary))',
};

export default function ProjectStatusChart() {
  const { language } = useLanguage();
  const { activeOrgId } = useOrganization();

  const { data, isLoading } = useQuery({
    queryKey: ['project-status-distribution', activeOrgId],
    queryFn: async () => {
      if (!activeOrgId) return [];

      const { data: orgProfiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('organization_id', activeOrgId);

      const userIds = orgProfiles?.map(p => p.user_id) || [];
      if (userIds.length === 0) return [];

      const { data: projects } = await supabase
        .from('projects')
        .select('status')
        .in('created_by', userIds);

      const statusCounts: Record<string, number> = {};
      projects?.forEach(p => {
        const status = p.status || 'planning';
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      });

      return Object.entries(statusCounts).map(([status, count]) => ({
        name: language === 'en' 
          ? status.replace('_', ' ').charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')
          : status === 'planning' ? 'تخطيط'
          : status === 'active' ? 'نشط'
          : status === 'on_hold' ? 'معلق'
          : 'مكتمل',
        value: count,
        color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] || 'hsl(var(--muted))',
      }));
    },
    enabled: !!activeOrgId,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {language === 'en' ? 'Project Status Distribution' : 'توزيع حالة المشاريع'}
        </CardTitle>
        <CardDescription>
          {language === 'en' ? 'Projects by current status' : 'المشاريع حسب الحالة الحالية'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--popover))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center text-muted-foreground py-12">
            {language === 'en' ? 'No projects yet' : 'لا توجد مشاريع بعد'}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
