import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { MapPin, Calendar, DollarSign, Users, Target, TrendingUp } from 'lucide-react';
import { DemoProject } from '@/data/demoProjects';

interface ProjectOverviewProps {
  project: DemoProject;
}

export default function ProjectOverview({ project }: ProjectOverviewProps) {
  const { language } = useLanguage();

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language === 'en' ? 'en-US' : 'ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Planned':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  // Calculate project progress (demo calculation)
  const startDate = new Date(project.startDate);
  const endDate = new Date(project.endDate);
  const currentDate = new Date();
  const totalDuration = endDate.getTime() - startDate.getTime();
  const elapsedDuration = currentDate.getTime() - startDate.getTime();
  const progressPercentage = Math.max(0, Math.min(100, (elapsedDuration / totalDuration) * 100));

  const kpiData = [
    {
      title: language === 'en' ? 'Total Beneficiaries' : 'إجمالي المستفيدين',
      value: project.beneficiaries.toLocaleString(),
      icon: Users,
      change: '+12%',
      changeType: 'positive' as const
    },
    {
      title: language === 'en' ? 'Active Indicators' : 'المؤشرات النشطة',
      value: project.indicatorsCount,
      icon: Target,
      change: '+2',
      changeType: 'positive' as const
    },
    {
      title: language === 'en' ? 'Budget Utilization' : 'استخدام الميزانية',
      value: '68%',
      icon: DollarSign,
      change: '+5%',
      changeType: 'positive' as const
    },
    {
      title: language === 'en' ? 'Project Progress' : 'تقدم المشروع',
      value: `${Math.round(progressPercentage)}%`,
      icon: TrendingUp,
      change: 'On Track',
      changeType: 'neutral' as const
    }
  ];

  return (
    <div className="space-y-6">
      {/* Project Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Project Status' : 'حالة المشروع'}
            </CardTitle>
            <Badge className={getStatusColor(project.status)}>
              {language === 'en' ? project.status : 
               project.status === 'Ongoing' ? 'جاري' :
               project.status === 'Completed' ? 'مكتمل' : 'مخطط'}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4" />
                {formatDate(project.startDate)} - {formatDate(project.endDate)}
              </div>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {Math.round(progressPercentage)}% {language === 'en' ? 'Complete' : 'مكتمل'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Project Manager' : 'مدير المشروع'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{project.owner}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Lead Manager' : 'المدير الرئيسي'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Location' : 'الموقع'}
            </CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{project.location}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Primary Location' : 'الموقع الأساسي'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* KPI Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => {
          const IconComponent = kpi.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                <IconComponent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{kpi.value}</div>
                <p className={`text-xs ${
                  kpi.changeType === 'positive' ? 'text-green-600' : 
                  kpi.changeType === 'neutral' ? 'text-muted-foreground' : 
                  'text-red-600'
                }`}>
                  {kpi.change} {language === 'en' ? 'from last month' : 'من الشهر الماضي'}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Project Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Project Information' : 'معلومات المشروع'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                {language === 'en' ? 'Description' : 'الوصف'}
              </label>
              <p className="mt-1">
                {language === 'en' 
                  ? `This project aims to create sustainable impact in ${project.location} through comprehensive implementation of social development initiatives.`
                  : `يهدف هذا المشروع إلى خلق تأثير مستدام في ${project.location} من خلال التنفيذ الشامل لمبادرات التنمية الاجتماعية.`
                }
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                {language === 'en' ? 'Donor' : 'المانح'}
              </label>
              <p className="mt-1 font-medium">{project.donor}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                {language === 'en' ? 'Total Budget' : 'إجمالي الميزانية'}
              </label>
              <p className="mt-1 text-lg font-semibold">
                {formatCurrency(project.budget, project.currency)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Sustainable Development Goals' : 'أهداف التنمية المستدامة'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {/* Demo SDGs - in real app this would come from project data */}
              {[
                { id: 1, name: 'No Poverty' },
                { id: 3, name: 'Good Health' },
                { id: 4, name: 'Quality Education' },
                { id: 6, name: 'Clean Water' }
              ].map((sdg) => (
                <Badge key={sdg.id} variant="outline" className="justify-center p-2">
                  SDG {sdg.id}: {sdg.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}