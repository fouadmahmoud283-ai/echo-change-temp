import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { useOrganizationTeam, OrganizationRole, AddUserData } from '@/hooks/useOrganizationTeam';

interface AddUserDialogProps {
  roles: OrganizationRole[];
}

export function AddUserDialog({ roles }: AddUserDialogProps) {
  const { language } = useLanguage();
  const { addUser } = useOrganizationTeam();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<AddUserData>({
    name: '',
    email: '',
    role_id: '',
    language_preference: 'en'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.role_id) {
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return;
    }

    try {
      await addUser.mutateAsync(formData);
      setFormData({ name: '', email: '', role_id: '', language_preference: 'en' });
      setOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add User' : 'إضافة مستخدم'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Add New User' : 'إضافة مستخدم جديد'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              {language === 'en' ? 'Full Name' : 'الاسم الكامل'}
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={language === 'en' ? 'Enter full name' : 'أدخل الاسم الكامل'}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              {language === 'en' ? 'Email Address' : 'عنوان البريد الإلكتروني'}
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={language === 'en' ? 'Enter email address' : 'أدخل عنوان البريد الإلكتروني'}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>
              {language === 'en' ? 'Organization Role' : 'الدور في المنظمة'}
            </Label>
            <Select 
              value={formData.role_id} 
              onValueChange={(value) => setFormData({ ...formData, role_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={language === 'en' ? 'Select role' : 'اختر الدور'} />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>
              {language === 'en' ? 'Language Preference' : 'تفضيل اللغة'}
            </Label>
            <Select 
              value={formData.language_preference} 
              onValueChange={(value) => setFormData({ ...formData, language_preference: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="ar">العربية</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={addUser.isPending}>
              {addUser.isPending 
                ? (language === 'en' ? 'Adding...' : 'جارٍ الإضافة...')
                : (language === 'en' ? 'Add User' : 'إضافة مستخدم')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}