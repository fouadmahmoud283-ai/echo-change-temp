import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDashboardData } from '@/hooks/useDashboardData';
import AddProjectDialog from '@/components/Projects/AddProjectDialog';
import ProjectStatusChart from '@/components/Dashboard/ProjectStatusChart';
import BudgetUtilization from '@/components/Dashboard/BudgetUtilization';
import UpcomingDeadlines from '@/components/Dashboard/UpcomingDeadlines';
import SurveyStats from '@/components/Dashboard/SurveyStats';
import { 
  BarChart3, 
  Users, 
  FolderOpen, 
  Target, 
  TrendingUp, 
  FileText,
  Clock,
  Plus,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatDistanceToNow } from 'date-fns';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--info))', 'hsl(var(--warning))', 'hsl(var(--success))', 'hsl(var(--muted-foreground))'];

export default function Dashboard() {
  const { language, isRTL } = useLanguage();
  const { stats, statsLoading, projectsBySDG, sdgLoading, beneficiariesByCategory, beneficiariesLoading, recentActivity, activityLoading } = useDashboardData();

  const formatCurrency = (amount: number, currency: string) => {
    if (amount >= 1000000) {
      return `${currency} ${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `${currency} ${(amount / 1000).toFixed(1)}K`;
    }
    return `${currency} ${amount.toFixed(0)}`;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(num);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'project_created':
        return <FolderOpen className="h-4 w-4" />;
      case 'report_published':
        return <FileText className="h-4 w-4" />;
      case 'team_added':
        return <Users className="h-4 w-4" />;
      case 'indicator_updated':
        return <Target className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getActivityTitle = (item: any) => {
    if (language === 'ar') {
      switch (item.type) {
        case 'project_created':
          return 'مشروع جديد';
        case 'report_published':
          return 'تقرير منشور';
        case 'team_added':
          return 'عضو جديد';
        case 'indicator_updated':
          return 'مؤشر محدث';
        default:
          return item.title;
      }
    }
    return item.title;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {language === 'en' ? 'Account Dashboard' : 'لوحة التحكم'}
        </h1>
        <p className="text-muted-foreground">
          {language === 'en' 
            ? 'Organization-level visibility and key metrics at a glance.' 
            : 'رؤية على مستوى المنظمة والمقاييس الرئيسية في لمحة.'
          }
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link to="/projects">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {language === 'en' ? 'Total Projects' : 'إجمالي المشاريع'}
              </CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{formatNumber(stats?.totalProjects || 0)}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {language === 'en' ? 'All projects' : 'جميع المشاريع'}
              </p>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Active Projects' : 'المشاريع النشطة'}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-success">{formatNumber(stats?.activeProjects || 0)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'en' ? 'Currently active' : 'نشطة حاليا'}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Beneficiaries' : 'إجمالي المستفيدين'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{formatNumber(stats?.totalBeneficiaries || 0)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'en' ? 'People impacted' : 'الأشخاص المتأثرين'}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link to="/team">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {language === 'en' ? 'Team Members' : 'أعضاء الفريق'}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{formatNumber(stats?.totalTeamMembers || 0)}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {language === 'en' ? 'Organization members' : 'أعضاء المنظمة'}
              </p>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Budget' : 'إجمالي الميزانية'}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">{formatCurrency(stats?.totalBudget || 0, stats?.currency || 'USD')}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'en' ? 'Across all projects' : 'عبر جميع المشاريع'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {language === 'en' ? 'Quick Actions' : 'إجراءات سريعة'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <AddProjectDialog>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'en' ? 'New Project' : 'مشروع جديد'}
              </Button>
            </AddProjectDialog>
            <Button variant="outline" asChild>
              <Link to="/team">
                <Users className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Manage Team' : 'إدارة الفريق'}
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/projects">
                <FileText className="h-4 w-4 mr-2" />
                {language === 'en' ? 'View Reports' : 'عرض التقارير'}
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/settings">
                <Target className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Settings' : 'الإعدادات'}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* New Widgets Row */}
      <div className="grid gap-6 md:grid-cols-2">
        <ProjectStatusChart />
        <BudgetUtilization />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <UpcomingDeadlines />
        <SurveyStats />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Projects by SDG */}
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Projects by SDG Goal' : 'المشاريع حسب أهداف التنمية المستدامة'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Distribution of projects across SDG goals' 
                : 'توزيع المشاريع عبر أهداف التنمية المستدامة'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sdgLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : projectsBySDG && projectsBySDG.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={projectsBySDG}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="sdg" stroke="hsl(var(--foreground))" />
                  <YAxis stroke="hsl(var(--foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--popover))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-muted-foreground py-12">
                {language === 'en' ? 'No data available' : 'لا توجد بيانات متاحة'}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Beneficiaries by Category */}
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Beneficiaries by Category' : 'المستفيدين حسب الفئة'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Distribution of beneficiaries across categories' 
                : 'توزيع المستفيدين عبر الفئات'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {beneficiariesLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : beneficiariesByCategory && beneficiariesByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={beneficiariesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percent }) => `${category}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    dataKey="count"
                  >
                    {beneficiariesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--popover))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-muted-foreground py-12">
                {language === 'en' ? 'No data available' : 'لا توجد بيانات متاحة'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                {language === 'en' ? 'Recent Activity' : 'النشاط الأخير'}
              </CardTitle>
              <CardDescription>
                {language === 'en' 
                  ? 'Latest updates across your organization' 
                  : 'آخر التحديثات عبر منظمتك'
                }
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentActivity && recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                  <div className="mt-1 p-2 rounded-full bg-muted">
                    {getActivityIcon(item.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">
                      {getActivityTitle(item)}
                      {item.projectName && (
                        <span className="text-muted-foreground font-normal">
                          {' '}- {item.projectName}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.actor} • {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              {language === 'en' 
                ? 'No recent activity. Start creating projects to see updates here.' 
                : 'لا توجد أنشطة حديثة. ابدأ بإنشاء المشاريع لرؤية التحديثات هنا.'
              }
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}