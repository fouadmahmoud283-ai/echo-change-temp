import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useNotificationPreferences } from '@/hooks/useNotificationPreferences';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/LanguageContext';

export function NotificationPreferences() {
  const { language } = useLanguage();
  const { preferences, isLoading, updatePreferences } = useNotificationPreferences();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!preferences) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {language === 'en' ? 'Notification Preferences' : 'تفضيلات الإشعارات'}
        </CardTitle>
        <CardDescription>
          {language === 'en' 
            ? 'Manage how you receive notifications' 
            : 'إدارة كيفية تلقي الإشعارات'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-medium">
            {language === 'en' ? 'Notification Channels' : 'قنوات الإشعارات'}
          </h3>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="email" className="flex-1">
              <div>
                <p className="font-medium">
                  {language === 'en' ? 'Email Notifications' : 'إشعارات البريد الإلكتروني'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'Receive notifications via email' 
                    : 'تلقي الإشعارات عبر البريد الإلكتروني'}
                </p>
              </div>
            </Label>
            <Switch
              id="email"
              checked={preferences.email_enabled}
              onCheckedChange={(checked) => 
                updatePreferences({ email_enabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="in-app" className="flex-1">
              <div>
                <p className="font-medium">
                  {language === 'en' ? 'In-App Notifications' : 'الإشعارات داخل التطبيق'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'Show notifications in the app' 
                    : 'عرض الإشعارات في التطبيق'}
                </p>
              </div>
            </Label>
            <Switch
              id="in-app"
              checked={preferences.in_app_enabled}
              onCheckedChange={(checked) => 
                updatePreferences({ in_app_enabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="push" className="flex-1">
              <div>
                <p className="font-medium">
                  {language === 'en' ? 'Push Notifications' : 'الإشعارات الفورية'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'Receive push notifications on mobile' 
                    : 'تلقي الإشعارات الفورية على الهاتف المحمول'}
                </p>
              </div>
            </Label>
            <Switch
              id="push"
              checked={preferences.push_enabled}
              onCheckedChange={(checked) => 
                updatePreferences({ push_enabled: checked })
              }
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-medium">
            {language === 'en' ? 'Notification Types' : 'أنواع الإشعارات'}
          </h3>

          <div className="flex items-center justify-between">
            <Label htmlFor="system" className="flex-1">
              <div>
                <p className="font-medium">
                  {language === 'en' ? 'System Notifications' : 'إشعارات النظام'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'Updates, reports, and system events' 
                    : 'التحديثات والتقارير وأحداث النظام'}
                </p>
              </div>
            </Label>
            <Switch
              id="system"
              checked={preferences.notification_types.system}
              onCheckedChange={(checked) => 
                updatePreferences({ 
                  notification_types: { 
                    ...preferences.notification_types, 
                    system: checked 
                  } 
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="user" className="flex-1">
              <div>
                <p className="font-medium">
                  {language === 'en' ? 'User Notifications' : 'إشعارات المستخدم'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'Mentions, comments, and team updates' 
                    : 'الإشارات والتعليقات وتحديثات الفريق'}
                </p>
              </div>
            </Label>
            <Switch
              id="user"
              checked={preferences.notification_types.user}
              onCheckedChange={(checked) => 
                updatePreferences({ 
                  notification_types: { 
                    ...preferences.notification_types, 
                    user: checked 
                  } 
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="ai" className="flex-1">
              <div>
                <p className="font-medium">
                  {language === 'en' ? 'AI Notifications' : 'إشعارات الذكاء الاصطناعي'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'AI insights and recommendations' 
                    : 'رؤى وتوصيات الذكاء الاصطناعي'}
                </p>
              </div>
            </Label>
            <Switch
              id="ai"
              checked={preferences.notification_types.ai}
              onCheckedChange={(checked) => 
                updatePreferences({ 
                  notification_types: { 
                    ...preferences.notification_types, 
                    ai: checked 
                  } 
                })
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
