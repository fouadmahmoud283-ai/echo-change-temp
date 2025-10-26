import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  UserPlus, 
  FileText, 
  Settings, 
  Shield,
  Database
} from 'lucide-react';

export default function QuickActions() {
  const { language } = useLanguage();
  const navigate = useNavigate();

  const actions = [
    {
      title: language === 'en' ? 'Create Organization' : 'إنشاء منظمة',
      description: language === 'en' ? 'Add a new organization' : 'إضافة منظمة جديدة',
      icon: <Building2 className="h-5 w-5" />,
      onClick: () => navigate('/system-admin/organizations'),
    },
    {
      title: language === 'en' ? 'Add System Admin' : 'إضافة مسؤول نظام',
      description: language === 'en' ? 'Grant admin privileges' : 'منح صلاحيات المسؤول',
      icon: <UserPlus className="h-5 w-5" />,
      onClick: () => navigate('/system-admin/users'),
    },
    {
      title: language === 'en' ? 'View Audit Logs' : 'عرض سجلات التدقيق',
      description: language === 'en' ? 'Monitor system activity' : 'مراقبة نشاط النظام',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => navigate('/system-admin/audit-logs'),
    },
    {
      title: language === 'en' ? 'System Settings' : 'إعدادات النظام',
      description: language === 'en' ? 'Configure system preferences' : 'تكوين تفضيلات النظام',
      icon: <Settings className="h-5 w-5" />,
      onClick: () => navigate('/system-admin/settings'),
    },
    {
      title: language === 'en' ? 'Manage Roles' : 'إدارة الأدوار',
      description: language === 'en' ? 'Configure permissions' : 'تكوين الصلاحيات',
      icon: <Shield className="h-5 w-5" />,
      onClick: () => navigate('/system-admin/roles'),
    },
    {
      title: language === 'en' ? 'View All Users' : 'عرض جميع المستخدمين',
      description: language === 'en' ? 'User management' : 'إدارة المستخدمين',
      icon: <Database className="h-5 w-5" />,
      onClick: () => navigate('/system-admin/users'),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {language === 'en' ? 'Quick Actions' : 'إجراءات سريعة'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto flex-col items-start p-4 space-y-2"
              onClick={action.onClick}
            >
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                {action.icon}
                <span className="font-medium">{action.title}</span>
              </div>
              <p className="text-xs text-muted-foreground text-left rtl:text-right">
                {action.description}
              </p>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
