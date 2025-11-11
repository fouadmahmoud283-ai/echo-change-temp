import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useProject } from '@/hooks/useProjects';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, BarChart3, Users, Target, Workflow, UserCheck, FileText, Download, DollarSign, TrendingUp } from 'lucide-react';

// Import tab components
import ProjectOverview from '@/components/ProjectDetails/ProjectOverview';
import ProjectBeneficiaries from '@/components/ProjectDetails/ProjectBeneficiaries';
import ProjectIndicators from '@/components/ProjectDetails/ProjectIndicators';
import ProjectLogframe from '@/components/ProjectDetails/ProjectLogframe';
import ProjectTeam from '@/components/ProjectDetails/ProjectTeam';
import ProjectSurveys from '@/components/ProjectDetails/ProjectSurveys';
import ProjectReports from '@/components/ProjectDetails/ProjectReports';
import ProjectFinancials from '@/components/ProjectDetails/ProjectFinancials';
import ProjectCEA from '@/components/ProjectDetails/ProjectCEA';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');

  // Get project from database
  const { project, isLoading, error } = useProject(id || '');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-32" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">
          {language === 'en' ? 'Project Not Found' : 'لم يتم العثور على المشروع'}
        </h1>
        <p className="text-muted-foreground mb-4">
          {language === 'en' 
            ? 'The project you are looking for does not exist or you do not have access to it.'
            : 'المشروع الذي تبحث عنه غير موجود أو ليس لديك صلاحية للوصول إليه.'
          }
        </p>
        <Button asChild>
          <Link to="/projects">
            {language === 'en' ? 'Back to Projects' : 'العودة إلى المشاريع'}
          </Link>
        </Button>
      </div>
    );
  }

  const tabs = [
    {
      id: 'overview',
      label: language === 'en' ? 'Overview' : 'نظرة عامة',
      icon: BarChart3,
      component: ProjectOverview
    },
    {
      id: 'beneficiaries',
      label: language === 'en' ? 'Beneficiaries' : 'المستفيدون',
      icon: Users,
      component: ProjectBeneficiaries
    },
    {
      id: 'indicators',
      label: language === 'en' ? 'Indicators' : 'المؤشرات',
      icon: Target,
      component: ProjectIndicators
    },
    {
      id: 'logframe',
      label: language === 'en' ? 'Logframe / TOC' : 'الإطار المنطقي / نظرية التغيير',
      icon: Workflow,
      component: ProjectLogframe
    },
    {
      id: 'financials',
      label: language === 'en' ? 'Financials' : 'الماليات',
      icon: DollarSign,
      component: ProjectFinancials
    },
    {
      id: 'team',
      label: language === 'en' ? 'Team & Roles' : 'الفريق والأدوار',
      icon: UserCheck,
      component: ProjectTeam
    },
    {
      id: 'surveys',
      label: language === 'en' ? 'Data Collection' : 'جمع البيانات',
      icon: FileText,
      component: ProjectSurveys
    },
    {
      id: 'reports',
      label: language === 'en' ? 'Reports' : 'التقارير',
      icon: Download,
      component: ProjectReports
    },
    {
      id: 'cea',
      label: language === 'en' ? 'CEA Analysis' : 'تحليل فعالية التكلفة',
      icon: TrendingUp,
      component: ProjectCEA
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link to="/projects">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Back to Projects' : 'العودة إلى المشاريع'}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
            <p className="text-muted-foreground">
              {language === 'en' ? 'Project ID:' : 'معرف المشروع:'} {project.id}
            </p>
          </div>
        </div>
      </div>

      {/* Project Details Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <CardHeader className="pb-0">
              <TabsList className="grid grid-cols-3 lg:grid-cols-9 w-full h-auto p-1">
                {tabs.map(tab => {
                  const IconComponent = tab.icon;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="flex flex-col gap-1 p-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      <IconComponent className="h-4 w-4" />
                      <span className="text-xs font-medium">{tab.label}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardHeader>

            {tabs.map(tab => {
              const TabComponent = tab.component;
              return (
                <TabsContent key={tab.id} value={tab.id} className="p-6">
                  <TabComponent project={project} />
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}