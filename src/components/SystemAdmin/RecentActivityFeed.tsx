import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  UserPlus, 
  Building2, 
  Shield, 
  Settings, 
  Trash2, 
  Edit,
  Activity
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

function getActionIcon(action: string, entityType: string) {
  if (action === 'INSERT' && entityType === 'profiles') return <UserPlus className="h-4 w-4" />;
  if (action === 'INSERT' && entityType === 'organizations') return <Building2 className="h-4 w-4" />;
  if (action === 'UPDATE' && entityType === 'system_user_roles') return <Shield className="h-4 w-4" />;
  if (action === 'UPDATE' && entityType === 'system_settings') return <Settings className="h-4 w-4" />;
  if (action === 'DELETE') return <Trash2 className="h-4 w-4" />;
  if (action === 'UPDATE') return <Edit className="h-4 w-4" />;
  return <Activity className="h-4 w-4" />;
}

function getActionColor(action: string) {
  if (action === 'INSERT') return 'text-green-600';
  if (action === 'UPDATE') return 'text-blue-600';
  if (action === 'DELETE') return 'text-red-600';
  return 'text-muted-foreground';
}

function formatAction(action: string, entityType: string, language: string) {
  const actionMap: Record<string, Record<string, string>> = {
    INSERT: {
      en: 'created',
      ar: 'أنشأ',
    },
    UPDATE: {
      en: 'updated',
      ar: 'حدّث',
    },
    DELETE: {
      en: 'deleted',
      ar: 'حذف',
    },
  };

  const entityMap: Record<string, Record<string, string>> = {
    profiles: {
      en: 'user',
      ar: 'مستخدم',
    },
    organizations: {
      en: 'organization',
      ar: 'منظمة',
    },
    system_user_roles: {
      en: 'system role',
      ar: 'دور النظام',
    },
    system_settings: {
      en: 'system setting',
      ar: 'إعداد النظام',
    },
  };

  const actionText = actionMap[action]?.[language] || action;
  const entityText = entityMap[entityType]?.[language] || entityType;

  return `${actionText} ${entityText}`;
}

export default function RecentActivityFeed() {
  const { language } = useLanguage();
  const { logs, isLoading } = useAuditLogs({ limit: 10 });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start space-x-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {language === 'en' ? 'Recent Activity' : 'النشاط الأخير'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {language === 'en' ? 'No recent activity' : 'لا يوجد نشاط حديث'}
            </p>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <div key={log.id} className="flex items-start space-x-3 rtl:space-x-reverse">
                  <div className={`mt-1 ${getActionColor(log.action)}`}>
                    {getActionIcon(log.action, log.entity_type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm">
                      <span className="font-medium">
                        {log.profiles?.name || (language === 'en' ? 'System' : 'النظام')}
                      </span>{' '}
                      {formatAction(log.action, log.entity_type, language)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
