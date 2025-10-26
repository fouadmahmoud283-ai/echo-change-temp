import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { Building2, Users, FolderKanban, Activity, TrendingUp, TrendingDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
  isLoading?: boolean;
}

function StatCard({ title, value, subtitle, icon, trend, onClick, isLoading }: StatCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4 rounded" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-16 mb-2" />
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={onClick ? 'cursor-pointer hover:bg-accent/50 transition-colors' : ''}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
        {trend && (
          <div className={`flex items-center text-xs mt-1 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
            {trend.value}%
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface OverviewCardsProps {
  organizationStats?: {
    total: number;
    active: number;
    suspended: number;
  };
  usersCount?: number;
  projectsCount?: number;
  isLoading?: boolean;
  onOrganizationsClick?: () => void;
  onUsersClick?: () => void;
  onProjectsClick?: () => void;
}

export default function OverviewCards({
  organizationStats,
  usersCount,
  projectsCount,
  isLoading,
  onOrganizationsClick,
  onUsersClick,
  onProjectsClick,
}: OverviewCardsProps) {
  const { language } = useLanguage();

  const cards = [
    {
      title: language === 'en' ? 'Organizations' : 'المنظمات',
      value: organizationStats?.total || 0,
      subtitle: language === 'en' 
        ? `${organizationStats?.active || 0} active, ${organizationStats?.suspended || 0} suspended`
        : `${organizationStats?.active || 0} نشطة، ${organizationStats?.suspended || 0} معلقة`,
      icon: <Building2 className="h-4 w-4" />,
      onClick: onOrganizationsClick,
    },
    {
      title: language === 'en' ? 'Total Users' : 'إجمالي المستخدمين',
      value: usersCount || 0,
      subtitle: language === 'en' ? 'Across all organizations' : 'عبر جميع المنظمات',
      icon: <Users className="h-4 w-4" />,
      onClick: onUsersClick,
    },
    {
      title: language === 'en' ? 'Total Projects' : 'إجمالي المشاريع',
      value: projectsCount || 0,
      subtitle: language === 'en' ? 'Active projects' : 'المشاريع النشطة',
      icon: <FolderKanban className="h-4 w-4" />,
      onClick: onProjectsClick,
    },
    {
      title: language === 'en' ? 'System Health' : 'صحة النظام',
      value: language === 'en' ? 'Good' : 'جيد',
      subtitle: language === 'en' ? 'All systems operational' : 'جميع الأنظمة تعمل',
      icon: <Activity className="h-4 w-4" />,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <StatCard
          key={index}
          title={card.title}
          value={card.value}
          subtitle={card.subtitle}
          icon={card.icon}
          onClick={card.onClick}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}
