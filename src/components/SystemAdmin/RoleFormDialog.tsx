import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLanguage } from '@/contexts/LanguageContext';
import { SystemRole } from '@/hooks/useSystemRoles';
import PermissionsEditor from './PermissionsEditor';

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: SystemRole | null;
  onSubmit: (data: any) => void;
  isSubmitting?: boolean;
}

export default function RoleFormDialog({
  open,
  onOpenChange,
  role,
  onSubmit,
  isSubmitting = false,
}: RoleFormDialogProps) {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: {} as Record<string, boolean>,
  });

  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name,
        description: role.description || '',
        permissions: role.permissions,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        permissions: {},
      });
    }
  }, [role, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role) {
      onSubmit({ id: role.id, ...formData });
    } else {
      onSubmit(formData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {role
              ? language === 'en' ? 'Edit Role' : 'تعديل الدور'
              : language === 'en' ? 'Create Role' : 'إنشاء دور'
            }
          </DialogTitle>
          <DialogDescription>
            {role
              ? language === 'en' ? 'Update role details and permissions' : 'تحديث تفاصيل الدور والصلاحيات'
              : language === 'en' ? 'Create a new system role with specific permissions' : 'إنشاء دور نظام جديد بصلاحيات محددة'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  {language === 'en' ? 'Role Name' : 'اسم الدور'}
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={language === 'en' ? 'Enter role name' : 'أدخل اسم الدور'}
                  required
                  disabled={isSubmitting}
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
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label>
                  {language === 'en' ? 'Permissions' : 'الصلاحيات'}
                </Label>
                <PermissionsEditor
                  permissions={formData.permissions}
                  onChange={(permissions) => setFormData({ ...formData, permissions })}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? language === 'en' ? 'Saving...' : 'جارٍ الحفظ...'
                : role
                ? language === 'en' ? 'Update' : 'تحديث'
                : language === 'en' ? 'Create' : 'إنشاء'
              }
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
