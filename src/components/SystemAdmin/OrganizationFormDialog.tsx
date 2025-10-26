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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { Organization } from '@/hooks/useSystemOrganizations';

interface OrganizationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organization?: Organization | null;
  onSubmit: (data: any) => void;
  isSubmitting?: boolean;
}

export default function OrganizationFormDialog({
  open,
  onOpenChange,
  organization,
  onSubmit,
  isSubmitting = false,
}: OrganizationFormDialogProps) {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    status: 'active',
    subscription_tier: 'basic',
    max_users: 50,
    max_projects: 100,
  });

  useEffect(() => {
    if (organization) {
      setFormData({
        name: organization.name,
        status: organization.status,
        subscription_tier: organization.subscription_tier,
        max_users: organization.max_users,
        max_projects: organization.max_projects,
      });
    } else {
      setFormData({
        name: '',
        status: 'active',
        subscription_tier: 'basic',
        max_users: 50,
        max_projects: 100,
      });
    }
  }, [organization, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (organization) {
      onSubmit({ id: organization.id, ...formData });
    } else {
      onSubmit(formData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {organization
              ? language === 'en' ? 'Edit Organization' : 'تعديل المنظمة'
              : language === 'en' ? 'Create Organization' : 'إنشاء منظمة'
            }
          </DialogTitle>
          <DialogDescription>
            {organization
              ? language === 'en' ? 'Update organization details' : 'تحديث تفاصيل المنظمة'
              : language === 'en' ? 'Add a new organization to the system' : 'إضافة منظمة جديدة للنظام'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              {language === 'en' ? 'Organization Name' : 'اسم المنظمة'}
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={language === 'en' ? 'Enter organization name' : 'أدخل اسم المنظمة'}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">
                {language === 'en' ? 'Status' : 'الحالة'}
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
                disabled={isSubmitting}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">
                    {language === 'en' ? 'Active' : 'نشط'}
                  </SelectItem>
                  <SelectItem value="suspended">
                    {language === 'en' ? 'Suspended' : 'معلق'}
                  </SelectItem>
                  <SelectItem value="inactive">
                    {language === 'en' ? 'Inactive' : 'غير نشط'}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier">
                {language === 'en' ? 'Subscription Tier' : 'مستوى الاشتراك'}
              </Label>
              <Select
                value={formData.subscription_tier}
                onValueChange={(value) => setFormData({ ...formData, subscription_tier: value })}
                disabled={isSubmitting}
              >
                <SelectTrigger id="tier">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="max_users">
                {language === 'en' ? 'Max Users' : 'الحد الأقصى للمستخدمين'}
              </Label>
              <Input
                id="max_users"
                type="number"
                min="1"
                value={formData.max_users}
                onChange={(e) => setFormData({ ...formData, max_users: parseInt(e.target.value) || 50 })}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_projects">
                {language === 'en' ? 'Max Projects' : 'الحد الأقصى للمشاريع'}
              </Label>
              <Input
                id="max_projects"
                type="number"
                min="1"
                value={formData.max_projects}
                onChange={(e) => setFormData({ ...formData, max_projects: parseInt(e.target.value) || 100 })}
                disabled={isSubmitting}
              />
            </div>
          </div>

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
                : organization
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
