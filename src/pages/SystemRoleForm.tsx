import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemRoles } from '@/hooks/useSystemRoles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save } from 'lucide-react';
import PermissionsEditor from '@/components/SystemAdmin/PermissionsEditor';
import { Skeleton } from '@/components/ui/skeleton';

export default function SystemRoleForm() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const { getRoleDetails, createRole, updateRole, isCreating, isUpdating } = useSystemRoles();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: {} as Record<string, boolean>,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isEditMode && id) {
      setIsLoading(true);
      getRoleDetails(id)
        .then((details) => {
          setFormData({
            name: details.role.name,
            description: details.role.description || '',
            permissions: details.role.permissions,
          });
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [id, isEditMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isEditMode && id) {
      updateRole({ id, ...formData });
    } else {
      createRole(formData);
    }
    
    navigate('/system-admin/roles');
  };

  const handleCancel = () => {
    navigate('/system-admin/roles');
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleCancel}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {isEditMode
              ? language === 'en' ? 'Edit Role' : 'تعديل الدور'
              : language === 'en' ? 'Create Role' : 'إنشاء دور'
            }
          </h1>
          <p className="text-muted-foreground">
            {isEditMode
              ? language === 'en' ? 'Update role details and permissions' : 'تحديث تفاصيل الدور والصلاحيات'
              : language === 'en' ? 'Create a new system role with specific permissions' : 'إنشاء دور نظام جديد بصلاحيات محددة'
            }
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Basic Information' : 'المعلومات الأساسية'}
            </CardTitle>
            <CardDescription>
              {language === 'en'
                ? 'Provide a name and description for this role'
                : 'قدم اسمًا ووصفًا لهذا الدور'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                {language === 'en' ? 'Role Name' : 'اسم الدور'} *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={language === 'en' ? 'Enter role name' : 'أدخل اسم الدور'}
                required
                disabled={isCreating || isUpdating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                {language === 'en' ? 'Description' : 'الوصف'}
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={language === 'en' ? 'Enter role description' : 'أدخل وصف الدور'}
                rows={3}
                disabled={isCreating || isUpdating}
              />
              <p className="text-sm text-muted-foreground">
                {language === 'en'
                  ? 'A brief description of what this role is for'
                  : 'وصف موجز لما هو هذا الدور'
                }
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Permissions' : 'الصلاحيات'}
            </CardTitle>
            <CardDescription>
              {language === 'en'
                ? 'Select the permissions for this role. Users with this role will have access to these features.'
                : 'حدد الصلاحيات لهذا الدور. سيتمكن المستخدمون بهذا الدور من الوصول إلى هذه الميزات.'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PermissionsEditor
              permissions={formData.permissions}
              onChange={(permissions) => setFormData({ ...formData, permissions })}
              disabled={isCreating || isUpdating}
            />
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4 sticky bottom-6 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4 border rounded-lg">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isCreating || isUpdating}
          >
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button type="submit" disabled={isCreating || isUpdating}>
            <Save className="h-4 w-4 mr-2" />
            {isCreating || isUpdating
              ? language === 'en' ? 'Saving...' : 'جارٍ الحفظ...'
              : isEditMode
              ? language === 'en' ? 'Update Role' : 'تحديث الدور'
              : language === 'en' ? 'Create Role' : 'إنشاء الدور'
            }
          </Button>
        </div>
      </form>
    </div>
  );
}
