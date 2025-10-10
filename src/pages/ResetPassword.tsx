import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Globe, Lock } from 'lucide-react';

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { updatePassword, user } = useAuth();
  const { language, isRTL, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated via reset token
    if (!user) {
      toast.error(
        language === 'en'
          ? 'Invalid or expired password reset link'
          : 'رابط إعادة تعيين كلمة المرور غير صالح أو منتهي الصلاحية'
      );
      setTimeout(() => navigate('/auth'), 2000);
    }
  }, [user, navigate, language]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error(
        language === 'en'
          ? 'Passwords do not match'
          : 'كلمات المرور غير متطابقة'
      );
      return;
    }

    if (newPassword.length < 6) {
      toast.error(
        language === 'en'
          ? 'Password must be at least 6 characters'
          : 'يجب أن تكون كلمة المرور 6 أحرف على الأقل'
      );
      return;
    }

    setLoading(true);

    const { error } = await updatePassword(newPassword);

    if (error) {
      toast.error(
        language === 'en'
          ? error.message || 'Failed to reset password'
          : 'فشل في إعادة تعيين كلمة المرور'
      );
    } else {
      toast.success(
        language === 'en'
          ? 'Password updated successfully!'
          : 'تم تحديث كلمة المرور بنجاح!'
      );
      setTimeout(() => navigate('/dashboard'), 2000);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg space-y-4 sm:space-y-6">
        {/* Language Toggle */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLanguage}
            className="mb-3 sm:mb-4 transition-all duration-200 hover:scale-105 min-w-[120px]"
          >
            <Globe className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
            {language === 'en' ? 'العربية' : 'English'}
          </Button>
        </div>

        <Card className="transition-all duration-300 hover:shadow-lg border-border/50">
          <CardHeader className="text-center pb-4 sm:pb-6">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-xl sm:text-2xl lg:text-3xl font-bold">
              {language === 'en' ? 'Reset Password' : 'إعادة تعيين كلمة المرور'}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base mt-2">
              {language === 'en'
                ? 'Enter your new password below'
                : 'أدخل كلمة المرور الجديدة أدناه'}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-4 sm:px-6 lg:px-8">
            <form onSubmit={handleResetPassword} className="space-y-4 sm:space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="new-password"
                  className="text-sm sm:text-base font-medium"
                >
                  {language === 'en' ? 'New Password' : 'كلمة المرور الجديدة'}
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                  dir={isRTL ? 'rtl' : 'ltr'}
                  placeholder={language === 'en' ? 'Enter new password' : 'أدخل كلمة المرور الجديدة'}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="confirm-password"
                  className="text-sm sm:text-base font-medium"
                >
                  {language === 'en' ? 'Confirm Password' : 'تأكيد كلمة المرور'}
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                  dir={isRTL ? 'rtl' : 'ltr'}
                  placeholder={language === 'en' ? 'Confirm new password' : 'أكد كلمة المرور الجديدة'}
                />
              </div>

              <Button
                type="submit"
                className="w-full h-10 sm:h-11 mt-6 text-sm sm:text-base font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                disabled={loading}
              >
                {loading
                  ? (language === 'en' ? 'Updating...' : 'جاري التحديث...')
                  : (language === 'en' ? 'Update Password' : 'تحديث كلمة المرور')
                }
              </Button>

              <div className="text-center mt-4">
                <Button
                  type="button"
                  variant="link"
                  onClick={() => navigate('/auth')}
                  className="text-sm"
                >
                  {language === 'en' ? 'Back to Sign In' : 'العودة إلى تسجيل الدخول'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}