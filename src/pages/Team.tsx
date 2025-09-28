import { OrganizationTeam } from '@/components/Organization/OrganizationTeam';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Team() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {language === 'en' ? 'Team Management' : 'إدارة الفريق'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'Manage your organization team members, roles, and permissions'
              : 'إدارة أعضاء فريق منظمتك وأدوارهم وصلاحياتهم'
            }
          </p>
        </div>
        
        <OrganizationTeam />
      </div>
    </div>
  );
}