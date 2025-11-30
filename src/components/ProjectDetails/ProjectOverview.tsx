import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { MapPin, Calendar, DollarSign, Users, Target, TrendingUp, Pencil, FileText } from 'lucide-react';
import EditProjectDialog from './EditProjectDialog';
import ProjectDocuments from './ProjectDocuments';

interface ProjectOverviewProps {
  project: {
    id: string;
    name: string;
    description?: string;
    start_date: string;
    end_date: string;
    budget?: number;
    currency?: string;
    donor?: string;
    status?: string;
    sdgs?: number[];
    location?: any;
    [key: string]: any;
  };
}

export default function ProjectOverview({ project }: ProjectOverviewProps) {
  const { language } = useLanguage();
  const [editDialogOpen, setEditDialogOpen] = useState(false);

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

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'planning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusText = (status?: string) => {
    const statusMap: Record<string, { en: string; ar: string }> = {
      planning: { en: 'Planning', ar: 'التخطيط' },
      active: { en: 'Active', ar: 'نشط' },
      completed: { en: 'Completed', ar: 'مكتمل' },
      cancelled: { en: 'Cancelled', ar: 'ملغي' }
    };
    return statusMap[status || 'planning']?.[language] || (status || 'Planning');
  };

  const getLocationText = () => {
    if (typeof project.location === 'object' && project.location) {
      // Check if it's the new MENA 3-level format
      if (project.location.country && project.location.regions && Array.isArray(project.location.regions)) {
        const countryName = language === 'en' ? project.location.country : project.location.countryAr;
        const regs = project.location.regions;
        const names = regs.map((r: any) => language === 'en' ? r.region : r.regionAr);
        if (names.length === 0) return countryName;
        if (names.length <= 3) return `${countryName}: ${names.join(', ')}`;
        return language === 'en' 
          ? `${countryName}: ${names.slice(0, 2).join(', ')} (+${names.length - 2} more)`
          : `${countryName}: ${names.slice(0, 2).join(', ')} (+${names.length - 2} أخرى)`;
      }
      // Check if it's the old EgyptLocation format with governorates
      if (project.location.governorates && Array.isArray(project.location.governorates)) {
        const govs = project.location.governorates;
        const names = govs.map((g: any) => language === 'en' ? g.governorate : g.governorateAr);
        if (names.length === 0) return language === 'en' ? 'Not specified' : 'غير محدد';
        if (names.length <= 3) return names.join(', ');
        return language === 'en' 
          ? `${names.slice(0, 2).join(', ')} (+${names.length - 2} more)`
          : `${names.slice(0, 2).join(', ')} (+${names.length - 2} أخرى)`;
      }
      // Fallback for old location format
      return project.location.city || project.location.address || (language === 'en' ? 'Location' : 'الموقع');
    }
    return language === 'en' ? 'Not specified' : 'غير محدد';
  };

  // Calculate project progress
  const startDate = new Date(project.start_date);
  const endDate = new Date(project.end_date);
  const currentDate = new Date();
  const totalDuration = endDate.getTime() - startDate.getTime();
  const elapsedDuration = currentDate.getTime() - startDate.getTime();
  const progressPercentage = Math.max(0, Math.min(100, (elapsedDuration / totalDuration) * 100));

  const kpiData = [
    {
      title: language === 'en' ? 'Total Budget' : 'إجمالي الميزانية',
      value: project.budget ? formatCurrency(project.budget, project.currency || 'USD') : 'N/A',
      icon: DollarSign,
      change: '',
      changeType: 'neutral' as const
    },
    {
      title: language === 'en' ? 'Project Progress' : 'تقدم المشروع',
      value: `${Math.round(progressPercentage)}%`,
      icon: TrendingUp,
      change: project.status === 'active' ? (language === 'en' ? 'On Track' : 'على المسار الصحيح') : getStatusText(project.status),
      changeType: 'neutral' as const
    },
    {
      title: language === 'en' ? 'Duration' : 'المدة',
      value: `${Math.ceil(totalDuration / (1000 * 60 * 60 * 24))} days`,
      icon: Calendar,
      change: '',
      changeType: 'neutral' as const
    },
    {
      title: language === 'en' ? 'SDGs' : 'أهداف التنمية',
      value: project.sdgs?.length || 0,
      icon: Target,
      change: '',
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
              {getStatusText(project.status)}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4" />
                {formatDate(project.start_date)} - {formatDate(project.end_date)}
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
              {language === 'en' ? 'Donor/Funder' : 'المانح/الممول'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{project.donor || 'Not specified'}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Project Funder' : 'ممول المشروع'}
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
            <div className="text-lg font-semibold">{getLocationText()}</div>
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
                  kpi.changeType === 'neutral' ? 'text-muted-foreground' : 
                  'text-muted-foreground'
                }`}>
                  {kpi.change && (
                    <>
                      {kpi.change} {language === 'en' ? 'from last month' : 'من الشهر الماضي'}
                    </>
                  )}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Project Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>{language === 'en' ? 'Project Information' : 'معلومات المشروع'}</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditDialogOpen(true)}
            >
              <Pencil className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Edit' : 'تعديل'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                {language === 'en' ? 'Description' : 'الوصف'}
              </label>
              <p className="mt-1">
                {project.description || (language === 'en' 
                  ? `This project aims to create sustainable impact in ${getLocationText()} through comprehensive implementation of social development initiatives.`
                  : `يهدف هذا المشروع إلى خلق تأثير مستدام في ${getLocationText()} من خلال التنفيذ الشامل لمبادرات التنمية الاجتماعية.`
                )}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                {language === 'en' ? 'Donor' : 'المانح'}
              </label>
              <p className="mt-1 font-medium">{project.donor || 'Not specified'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                {language === 'en' ? 'Total Budget' : 'إجمالي الميزانية'}
              </label>
              <p className="mt-1 text-lg font-semibold">
                {project.budget ? formatCurrency(project.budget, project.currency || 'USD') : 'Not specified'}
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
              {project.sdgs && project.sdgs.length > 0 ? (
                project.sdgs.map((sdgId) => {
                  const sdgNames: Record<number, string> = {
                    1: 'No Poverty',
                    2: 'Zero Hunger',
                    3: 'Good Health',
                    4: 'Quality Education',
                    5: 'Gender Equality',
                    6: 'Clean Water',
                    7: 'Clean Energy',
                    8: 'Decent Work',
                    9: 'Innovation',
                    10: 'Reduced Inequalities',
                    11: 'Sustainable Cities',
                    12: 'Responsible Consumption',
                    13: 'Climate Action',
                    14: 'Life Below Water',
                    15: 'Life on Land',
                    16: 'Peace & Justice',
                    17: 'Partnerships'
                  };
                  
                  return (
                    <Badge key={sdgId} variant="outline" className="justify-center p-2">
                      SDG {sdgId}: {sdgNames[sdgId] || `Goal ${sdgId}`}
                    </Badge>
                  );
                })
              ) : (
                <p className="text-muted-foreground text-sm col-span-2 text-center py-4">
                  {language === 'en' ? 'No SDGs specified' : 'لم يتم تحديد أهداف التنمية المستدامة'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Documents */}
      <ProjectDocuments projectId={project.id} />

      {/* Edit Project Dialog */}
      <EditProjectDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        project={project}
      />
    </div>
  );
}