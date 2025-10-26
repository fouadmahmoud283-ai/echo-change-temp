import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { useSystemStats } from '@/hooks/useSystemStats';
import OverviewCards from '@/components/SystemAdmin/OverviewCards';
import RecentActivityFeed from '@/components/SystemAdmin/RecentActivityFeed';
import QuickActions from '@/components/SystemAdmin/QuickActions';

export default function SystemAdmin() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { 
    organizationStats, 
    usersCount, 
    projectsCount, 
    isLoading 
  } = useSystemStats();

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">
          {language === 'en' ? 'System Administration' : 'إدارة النظام'}
        </h1>
        <p className="text-muted-foreground">
          {language === 'en' 
            ? 'Manage organizations, users, and system settings'
            : 'إدارة المنظمات والمستخدمين وإعدادات النظام'
          }
        </p>
      </div>

      <OverviewCards
        organizationStats={organizationStats}
        usersCount={usersCount}
        projectsCount={projectsCount}
        isLoading={isLoading}
        onOrganizationsClick={() => navigate('/system-admin/organizations')}
        onUsersClick={() => navigate('/system-admin/users')}
        onProjectsClick={() => navigate('/projects')}
      />

      <QuickActions />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivityFeed />
        
        <div className="space-y-6">
          {/* Placeholder for future charts */}
          <div className="text-center text-muted-foreground py-12 border-2 border-dashed rounded-lg">
            {language === 'en' 
              ? 'Analytics charts will be displayed here'
              : 'سيتم عرض الرسوم البيانية التحليلية هنا'
            }
          </div>
        </div>
      </div>
    </div>
  );
}
