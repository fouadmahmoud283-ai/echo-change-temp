import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useProfile } from '@/hooks/useProfile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function Settings() {
  const { language, setLanguage } = useLanguage();
  const { profile, updateProfile } = useProfile();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    organization: profile?.organization || '',
    role: profile?.role || 'field_staff',
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateProfile.mutateAsync(formData);
      toast.success(
        language === 'en' 
          ? 'Profile updated successfully!' 
          : 'تم تحديث الملف الشخصي بنجاح!'
      );
    } catch (error) {
      toast.error(
        language === 'en' 
          ? 'Failed to update profile' 
          : 'فشل في تحديث الملف الشخصي'
      );
    }
    
    setLoading(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {language === 'en' ? 'Settings' : 'الإعدادات'}
        </h1>
        <p className="text-muted-foreground">
          {language === 'en' 
            ? 'Manage your account settings and preferences.' 
            : 'إدارة إعدادات حسابك وتفضيلاتك.'
          }
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Settings */}
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Profile Information' : 'معلومات الملف الشخصي'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Update your personal information and role.' 
                : 'تحديث المعلومات الشخصية والدور.'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  {language === 'en' ? 'Full Name' : 'الاسم الكامل'}
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization">
                  {language === 'en' ? 'Organization' : 'المنظمة'}
                </Label>
                <Input
                  id="organization"
                  value={formData.organization}
                  onChange={(e) => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">
                  {language === 'en' ? 'Role' : 'الدور'}
                </Label>
                <Select 
                  value={formData.role} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, role: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="field_staff">
                      {language === 'en' ? 'Field Staff' : 'موظف ميداني'}
                    </SelectItem>
                    <SelectItem value="project_manager">
                      {language === 'en' ? 'Project Manager' : 'مدير المشروع'}
                    </SelectItem>
                    <SelectItem value="admin">
                      {language === 'en' ? 'Admin' : 'مسؤول'}
                    </SelectItem>
                    <SelectItem value="donor">
                      {language === 'en' ? 'Donor' : 'مانح'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" disabled={loading}>
                {loading 
                  ? (language === 'en' ? 'Updating...' : 'جاري التحديث...') 
                  : (language === 'en' ? 'Update Profile' : 'تحديث الملف الشخصي')
                }
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Language Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Language Preferences' : 'تفضيلات اللغة'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Choose your preferred language for the interface.' 
                : 'اختر لغتك المفضلة للواجهة.'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>
                  {language === 'en' ? 'Interface Language' : 'لغة الواجهة'}
                </Label>
                <Select value={language} onValueChange={(value: 'en' | 'ar') => setLanguage(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ar">العربية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}