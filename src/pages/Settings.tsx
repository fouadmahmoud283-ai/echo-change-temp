import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import ProfilePictureUpload from '@/components/Profile/ProfilePictureUpload';
import PasswordChangeForm from '@/components/Profile/PasswordChangeForm';
import { NotificationPreferences } from '@/components/Notifications/NotificationPreferences';
import { User, Settings as SettingsIcon, Lock, Globe, Bell } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Timezone options
const timezones = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEDT)' },
];

export default function Settings() {
  const { language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const { profile, updateProfile, isLoading } = useProfile();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    organization: profile?.organization || '',
    role: profile?.role || 'field_staff',
    phone: profile?.phone || '',
    job_title: profile?.job_title || '',
    timezone: profile?.timezone || 'UTC',
  });

  // Update form when profile loads
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        organization: profile.organization || '',
        role: profile.role || 'field_staff',
        phone: profile.phone || '',
        job_title: profile.job_title || '',
        timezone: profile.timezone || 'UTC',
      });
    }
  }, [profile]);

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

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-5 w-96" />
        </div>
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <SettingsIcon className="h-8 w-8" />
          {language === 'en' ? 'User Profile' : 'الملف الشخصي'}
        </h1>
        <p className="text-muted-foreground">
          {language === 'en' 
            ? 'Manage your account settings and preferences.' 
            : 'إدارة إعدادات حسابك وتفضيلاتك.'
          }
        </p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            {language === 'en' ? 'Profile' : 'الملف'}
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            {language === 'en' ? 'Preferences' : 'التفضيلات'}
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            {language === 'en' ? 'Notifications' : 'الإشعارات'}
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            {language === 'en' ? 'Security' : 'الأمان'}
          </TabsTrigger>
        </TabsList>

        {/* Profile Information Tab */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Profile Picture Card */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === 'en' ? 'Profile Picture' : 'صورة الملف الشخصي'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Upload a profile picture to personalize your account' 
                    : 'قم بتحميل صورة الملف الشخصي لتخصيص حسابك'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProfilePictureUpload 
                  currentImageUrl={profile?.profile_picture_url}
                  onUploadComplete={() => {}}
                />
              </CardContent>
            </Card>

            {/* Basic Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === 'en' ? 'Basic Information' : 'المعلومات الأساسية'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Your personal details and contact information' 
                    : 'بياناتك الشخصية ومعلومات الاتصال'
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
                    <Label htmlFor="email">
                      {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      {language === 'en' ? 'Email cannot be changed' : 'لا يمكن تغيير البريد الإلكتروني'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      {language === 'en' ? 'Phone Number' : 'رقم الهاتف'}
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder={language === 'en' ? '+1234567890' : '٠١٢٣٤٥٦٧٨٩٠+'}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job_title">
                      {language === 'en' ? 'Job Title' : 'المسمى الوظيفي'}
                    </Label>
                    <Input
                      id="job_title"
                      value={formData.job_title}
                      onChange={(e) => setFormData(prev => ({ ...prev, job_title: e.target.value }))}
                      placeholder={language === 'en' ? 'e.g., Project Manager' : 'مثال: مدير المشروع'}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="organization">
                      {language === 'en' ? 'Department / Organization' : 'القسم / المنظمة'}
                    </Label>
                    <Input
                      id="organization"
                      value={formData.organization}
                      onChange={(e) => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">
                      {language === 'en' ? 'System Role' : 'دور النظام'}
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

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading 
                      ? (language === 'en' ? 'Updating...' : 'جاري التحديث...') 
                      : (language === 'en' ? 'Update Profile' : 'تحديث الملف الشخصي')
                    }
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Language Preferences Card */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === 'en' ? 'Language & Region' : 'اللغة والمنطقة'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Choose your preferred language and timezone' 
                    : 'اختر لغتك المفضلة والمنطقة الزمنية'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                      <SelectItem value="ar">العربية (Arabic)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {language === 'en' 
                      ? 'The interface will switch to RTL layout when Arabic is selected' 
                      : 'ستتحول الواجهة إلى تخطيط من اليمين إلى اليسار عند اختيار العربية'
                    }
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">
                    {language === 'en' ? 'Timezone' : 'المنطقة الزمنية'}
                  </Label>
                  <Select 
                    value={formData.timezone} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleUpdateProfile} 
                  disabled={loading}
                  className="w-full"
                >
                  {loading 
                    ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...') 
                    : (language === 'en' ? 'Save Preferences' : 'حفظ التفضيلات')
                  }
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <NotificationPreferences />
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            <PasswordChangeForm />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}