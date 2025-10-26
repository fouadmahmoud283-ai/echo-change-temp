import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface Permission {
  key: string;
  label: string;
  labelAr: string;
  description: string;
  descriptionAr: string;
  category: string;
}

const AVAILABLE_PERMISSIONS: Permission[] = [
  {
    key: 'manage_organizations',
    label: 'Manage Organizations',
    labelAr: 'إدارة المنظمات',
    description: 'Create, edit, and delete organizations',
    descriptionAr: 'إنشاء وتعديل وحذف المنظمات',
    category: 'Organizations',
  },
  {
    key: 'view_organizations',
    label: 'View Organizations',
    labelAr: 'عرض المنظمات',
    description: 'View all organizations and their details',
    descriptionAr: 'عرض جميع المنظمات وتفاصيلها',
    category: 'Organizations',
  },
  {
    key: 'manage_all_users',
    label: 'Manage All Users',
    labelAr: 'إدارة جميع المستخدمين',
    description: 'Create, edit, and delete users across all organizations',
    descriptionAr: 'إنشاء وتعديل وحذف المستخدمين عبر جميع المنظمات',
    category: 'Users',
  },
  {
    key: 'view_all_users',
    label: 'View All Users',
    labelAr: 'عرض جميع المستخدمين',
    description: 'View users across all organizations',
    descriptionAr: 'عرض المستخدمين عبر جميع المنظمات',
    category: 'Users',
  },
  {
    key: 'assign_system_roles',
    label: 'Assign System Roles',
    labelAr: 'تعيين أدوار النظام',
    description: 'Assign and remove system roles to/from users',
    descriptionAr: 'تعيين وإزالة أدوار النظام للمستخدمين',
    category: 'Users',
  },
  {
    key: 'manage_system_roles',
    label: 'Manage System Roles',
    labelAr: 'إدارة أدوار النظام',
    description: 'Create, edit, and delete system roles and permissions',
    descriptionAr: 'إنشاء وتعديل وحذف أدوار النظام والصلاحيات',
    category: 'Roles',
  },
  {
    key: 'view_system_roles',
    label: 'View System Roles',
    labelAr: 'عرض أدوار النظام',
    description: 'View system roles and their permissions',
    descriptionAr: 'عرض أدوار النظام وصلاحياتها',
    category: 'Roles',
  },
  {
    key: 'manage_system_settings',
    label: 'Manage System Settings',
    labelAr: 'إدارة إعدادات النظام',
    description: 'Configure system-wide settings and preferences',
    descriptionAr: 'تكوين الإعدادات والتفضيلات على مستوى النظام',
    category: 'Settings',
  },
  {
    key: 'view_system_settings',
    label: 'View System Settings',
    labelAr: 'عرض إعدادات النظام',
    description: 'View system settings',
    descriptionAr: 'عرض إعدادات النظام',
    category: 'Settings',
  },
  {
    key: 'view_audit_logs',
    label: 'View Audit Logs',
    labelAr: 'عرض سجلات التدقيق',
    description: 'View system audit logs and activity history',
    descriptionAr: 'عرض سجلات التدقيق وتاريخ النشاط',
    category: 'Security',
  },
  {
    key: 'export_data',
    label: 'Export Data',
    labelAr: 'تصدير البيانات',
    description: 'Export system data and reports',
    descriptionAr: 'تصدير بيانات النظام والتقارير',
    category: 'Data',
  },
  {
    key: 'assist_users',
    label: 'Assist Users',
    labelAr: 'مساعدة المستخدمين',
    description: 'Provide support and assistance to users',
    descriptionAr: 'تقديم الدعم والمساعدة للمستخدمين',
    category: 'Support',
  },
];

interface PermissionsEditorProps {
  permissions: Record<string, boolean>;
  onChange: (permissions: Record<string, boolean>) => void;
  disabled?: boolean;
}

export default function PermissionsEditor({
  permissions,
  onChange,
  disabled = false,
}: PermissionsEditorProps) {
  const { language } = useLanguage();

  const handleToggle = (key: string) => {
    onChange({
      ...permissions,
      [key]: !permissions[key],
    });
  };

  // Group permissions by category
  const categories = Array.from(new Set(AVAILABLE_PERMISSIONS.map(p => p.category)));

  return (
    <div className="space-y-6">
      {categories.map((category) => {
        const categoryPermissions = AVAILABLE_PERMISSIONS.filter(p => p.category === category);
        
        return (
          <Card key={category}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{category}</CardTitle>
              <CardDescription>
                {language === 'en' 
                  ? `Permissions related to ${category.toLowerCase()}`
                  : `الصلاحيات المتعلقة بـ ${category}`
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {categoryPermissions.map((permission, index) => (
                <div key={permission.key}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <Label htmlFor={permission.key} className="cursor-pointer font-medium">
                        {language === 'en' ? permission.label : permission.labelAr}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {language === 'en' ? permission.description : permission.descriptionAr}
                      </p>
                    </div>
                    <Switch
                      id={permission.key}
                      checked={permissions[permission.key] || false}
                      onCheckedChange={() => handleToggle(permission.key)}
                      disabled={disabled}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
