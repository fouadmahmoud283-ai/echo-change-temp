import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordChangeForm() {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const validatePassword = (password: string): boolean => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const minLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    
    return minLength && hasUpper && hasLower && hasNumber;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error(language === 'en' ? 'Passwords do not match' : 'كلمات المرور غير متطابقة');
      return;
    }

    if (!validatePassword(formData.newPassword)) {
      toast.error(
        language === 'en' 
          ? 'Password must be at least 8 characters with uppercase, lowercase, and number' 
          : 'يجب أن تكون كلمة المرور 8 أحرف على الأقل وتحتوي على أحرف كبيرة وصغيرة ورقم'
      );
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: formData.newPassword
      });

      if (error) throw error;

      toast.success(language === 'en' ? 'Password updated successfully!' : 'تم تحديث كلمة المرور بنجاح!');
      
      // Clear form
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error: any) {
      console.error('Error updating password:', error);
      toast.error(language === 'en' ? 'Failed to update password' : 'فشل في تحديث كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5" />
          {language === 'en' ? 'Change Password' : 'تغيير كلمة المرور'}
        </CardTitle>
        <CardDescription>
          {language === 'en' 
            ? 'Update your password to keep your account secure' 
            : 'قم بتحديث كلمة المرور للحفاظ على أمان حسابك'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="newPassword">
              {language === 'en' ? 'New Password' : 'كلمة المرور الجديدة'}
            </Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showPassword.new ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                required
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
              >
                {showPassword.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">
              {language === 'en' ? 'Confirm New Password' : 'تأكيد كلمة المرور الجديدة'}
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showPassword.confirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                required
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
              >
                {showPassword.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="text-sm text-muted-foreground space-y-1">
            <p className="font-medium">
              {language === 'en' ? 'Password requirements:' : 'متطلبات كلمة المرور:'}
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>{language === 'en' ? 'At least 8 characters' : 'على الأقل 8 أحرف'}</li>
              <li>{language === 'en' ? 'One uppercase letter' : 'حرف كبير واحد'}</li>
              <li>{language === 'en' ? 'One lowercase letter' : 'حرف صغير واحد'}</li>
              <li>{language === 'en' ? 'One number' : 'رقم واحد'}</li>
            </ul>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading 
              ? (language === 'en' ? 'Updating...' : 'جاري التحديث...') 
              : (language === 'en' ? 'Update Password' : 'تحديث كلمة المرور')
            }
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
