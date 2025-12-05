import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReportData } from '@/hooks/useReportData';
import { getTranslation } from '@/translations/reports';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Target, CheckCircle, FileText, Calendar, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ReportsDashboardProps {
  projectId: string;
  onOpenReportBuilder: () => void;
  onOpenSavedReports: () => void;
  onOpenSchedules: () => void;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

export const ReportsDashboard = ({ projectId, onOpenReportBuilder, onOpenSavedReports, onOpenSchedules }: ReportsDashboardProps) => {
  const { language } = useLanguage();
  const t = (key: string) => getTranslation(key, language as 'en' | 'ar');
  const isRTL = language === 'ar';
  const { data: reportData, isLoading } = useReportData(projectId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!reportData) return null;

  const summaryCards = [
    {
      title: t('Total Beneficiaries'),
      value: reportData.beneficiaries.total.toLocaleString(),
      icon: Users,
      color: 'hsl(var(--primary))',
    },
    {
      title: t('Indicators'),
      value: reportData.indicators.length,
      icon: Target,
      color: 'hsl(var(--secondary))',
    },
    {
      title: t('Surveys Collected'),
      value: reportData.surveys.responses,
      icon: FileText,
      color: 'hsl(var(--accent))',
    },
    {
      title: t('Team Members'),
      value: reportData.team.total,
      icon: CheckCircle,
      color: 'hsl(var(--muted))',
    },
  ];

  const avgProgress = reportData.indicators.length > 0
    ? Math.round(reportData.indicators.reduce((sum, ind) => sum + ind.progress, 0) / reportData.indicators.length)
    : 0;

  return (
    <div className={`space-y-6 ${language === 'ar' ? 'rtl' : 'ltr'}`}>
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-3 flex-wrap">
          <Button onClick={onOpenReportBuilder} className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            {t('Create Report')}
          </Button>
          <Button variant="outline" onClick={onOpenSavedReports} className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {t('Saved Reports')}
          </Button>
          <Button variant="outline" onClick={onOpenSchedules} className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {t('Schedules')}
          </Button>
        </div>
        <Badge variant="secondary" className="flex items-center gap-2 w-fit">
          <Calendar className="h-3 w-3" />
          {new Date().toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <card.icon className="h-4 w-4" style={{ color: card.color }} />
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" style={{ color: card.color }}>
                {card.value}
              </div>
              {index === 1 && reportData.indicators.length > 0 && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{t('Average Progress')}</span>
                    <span>{avgProgress}%</span>
                  </div>
                  <Progress value={avgProgress} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Beneficiaries by Category */}
        {reportData.beneficiaries.byCategory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Beneficiaries by Category')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.beneficiaries.byCategory} layout={isRTL ? 'vertical' : 'horizontal'}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey={isRTL ? undefined : "category"} type={isRTL ? "number" : "category"} reversed={isRTL} />
                  <YAxis dataKey={isRTL ? "category" : undefined} type={isRTL ? "category" : "number"} orientation={isRTL ? "right" : "left"} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Team Composition */}
        {reportData.team.byRole.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Team by Role')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.team.byRole}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {reportData.team.byRole.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Indicators Progress */}
      {reportData.indicators.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('Indicators Progress')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reportData.indicators.slice(0, 5).map((indicator) => (
                <div key={indicator.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{indicator.name}</span>
                    <Badge variant={indicator.progress >= 80 ? 'default' : indicator.progress >= 50 ? 'secondary' : 'destructive'}>
                      {indicator.progress}%
                    </Badge>
                  </div>
                  <Progress value={indicator.progress} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{t('Current')}: {indicator.actual_value} {indicator.unit}</span>
                    <span>{t('Target')}: {indicator.target_value} {indicator.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Project Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('Project Overview')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">{t('Logframe Elements')}</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div>Goals: {reportData.logframe.summary.goals}</div>
                <div>Outcomes: {reportData.logframe.summary.outcomes}</div>
                <div>Outputs: {reportData.logframe.summary.outputs}</div>
                <div>Activities: {reportData.logframe.summary.activities}</div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">{t('Data Collection')}</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div>Total Surveys: {reportData.surveys.total}</div>
                <div>Responses Collected: {reportData.surveys.responses}</div>
                <div>Completion Rate: {reportData.surveys.completionRate}%</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};