import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Globe } from 'lucide-react';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const { signIn, signUp, user, resetPassword } = useAuth();
  const { language, isRTL, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signIn(email, password);
    
    if (error) {
      toast.error(
        language === 'en' 
          ? error.message || 'Failed to sign in' 
          : 'فشل في تسجيل الدخول'
      );
    } else {
      toast.success(
        language === 'en' 
          ? 'Signed in successfully!' 
          : 'تم تسجيل الدخول بنجاح!'
      );
      navigate('/dashboard');
    }
    
    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signUp(email, password, name);
    
    if (error) {
      toast.error(
        language === 'en' 
          ? error.message || 'Failed to sign up' 
          : 'فشل في إنشاء الحساب'
      );
    } else {
      toast.success(
        language === 'en' 
          ? 'Account created successfully! Please check your email to verify your account.' 
          : 'تم إنشاء الحساب بنجاح! يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب.'
      );
    }
    
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await resetPassword(resetEmail);
    
    if (error) {
      toast.error(
        language === 'en' 
          ? error.message || 'Failed to send reset email' 
          : 'فشل في إرسال بريد إعادة التعيين'
      );
    } else {
      toast.success(
        language === 'en' 
          ? 'Password reset email sent! Please check your inbox.' 
          : 'تم إرسال بريد إعادة تعيين كلمة المرور! يرجى التحقق من صندوق الوارد.'
      );
      setShowForgotPassword(false);
      setResetEmail('');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-4 sm:p-6 md:p-8 lg:p-10 transition-all duration-300">
      <div className="w-full max-w-[95vw] sm:max-w-md lg:max-w-lg space-y-4 sm:space-y-6">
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
            <CardTitle className="text-xl sm:text-2xl lg:text-3xl font-bold transition-all duration-300">
              {language === 'en' ? 'Inpakt Platform' : 'منصة إنباكت'}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base lg:text-lg mt-2">
              {language === 'en' 
                ? 'Social Impact Tracking Platform' 
                : 'منصة تتبع التأثير الاجتماعي'
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="px-4 sm:px-6 lg:px-8">
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4 sm:mb-6 h-11 sm:h-12">
                <TabsTrigger 
                  value="signin" 
                  className="text-xs sm:text-sm transition-all duration-200 data-[state=active]:scale-105"
                >
                  {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
                </TabsTrigger>
                <TabsTrigger 
                  value="signup"
                  className="text-xs sm:text-sm transition-all duration-200 data-[state=active]:scale-105"
                >
                  {language === 'en' ? 'Sign Up' : 'إنشاء حساب'}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="signin" className="space-y-0">
                <form onSubmit={handleSignIn} className="space-y-4 sm:space-y-5">
                  <div className="space-y-2">
                    <Label 
                      htmlFor="signin-email" 
                      className="text-sm sm:text-base font-medium transition-colors duration-200"
                    >
                      {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                    </Label>
                    <Input
                      id="signin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                      dir={isRTL ? 'rtl' : 'ltr'}
                      placeholder={language === 'en' ? 'Enter your email' : 'أدخل بريدك الإلكتروني'}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label 
                      htmlFor="signin-password"
                      className="text-sm sm:text-base font-medium transition-colors duration-200"
                    >
                      {language === 'en' ? 'Password' : 'كلمة المرور'}
                    </Label>
                    <Input
                      id="signin-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                      dir={isRTL ? 'rtl' : 'ltr'}
                      placeholder={language === 'en' ? 'Enter your password' : 'أدخل كلمة المرور'}
                    />
                  </div>

                  <div className="text-right rtl:text-left">
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm p-0 h-auto font-normal"
                    >
                      {language === 'en' ? 'Forgot Password?' : 'نسيت كلمة المرور؟'}
                    </Button>
                  </div>
                  
                  <Button
                    type="submit" 
                    className="w-full h-10 sm:h-11 mt-6 text-sm sm:text-base font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]" 
                    disabled={loading}
                  >
                    {loading 
                      ? (language === 'en' ? 'Signing in...' : 'جاري تسجيل الدخول...') 
                      : (language === 'en' ? 'Sign In' : 'تسجيل الدخول')
                    }
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="signup" className="space-y-0">
                <form onSubmit={handleSignUp} className="space-y-4 sm:space-y-5">
                  <div className="space-y-2">
                    <Label 
                      htmlFor="signup-name"
                      className="text-sm sm:text-base font-medium transition-colors duration-200"
                    >
                      {language === 'en' ? 'Full Name' : 'الاسم الكامل'}
                    </Label>
                    <Input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                      dir={isRTL ? 'rtl' : 'ltr'}
                      placeholder={language === 'en' ? 'Enter your full name' : 'أدخل اسمك الكامل'}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label 
                      htmlFor="signup-email"
                      className="text-sm sm:text-base font-medium transition-colors duration-200"
                    >
                      {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                      dir={isRTL ? 'rtl' : 'ltr'}
                      placeholder={language === 'en' ? 'Enter your email' : 'أدخل بريدك الإلكتروني'}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label 
                      htmlFor="signup-password"
                      className="text-sm sm:text-base font-medium transition-colors duration-200"
                    >
                      {language === 'en' ? 'Password' : 'كلمة المرور'}
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full h-10 sm:h-11 transition-all duration-200 focus:scale-[1.02] text-sm sm:text-base"
                      dir={isRTL ? 'rtl' : 'ltr'}
                      placeholder={language === 'en' ? 'Create a password' : 'أنشئ كلمة مرور'}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full h-10 sm:h-11 mt-6 text-sm sm:text-base font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]" 
                    disabled={loading}
                  >
                    {loading 
                      ? (language === 'en' ? 'Creating Account...' : 'جاري إنشاء الحساب...') 
                      : (language === 'en' ? 'Create Account' : 'إنشاء حساب')
                    }
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Footer text for mobile */}
        <div className="text-center text-xs sm:text-sm text-muted-foreground px-4">
          {language === 'en' 
            ? 'By signing up, you agree to our Terms of Service and Privacy Policy'
            : 'بالتسجيل، أنت توافق على شروط الخدمة وسياسة الخصوصية الخاصة بنا'
          }
        </div>

        {/* Forgot Password Dialog */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 sm:p-6 z-50">
            <Card className="w-full max-w-[95vw] sm:max-w-md">
              <CardHeader>
                <CardTitle>
                  {language === 'en' ? 'Reset Password' : 'إعادة تعيين كلمة المرور'}
                </CardTitle>
                <CardDescription>
                  {language === 'en'
                    ? 'Enter your email address and we will send you a password reset link.'
                    : 'أدخل عنوان بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email">
                      {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                    </Label>
                    <Input
                      id="reset-email"
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      dir={isRTL ? 'rtl' : 'ltr'}
                      placeholder={language === 'en' ? 'Enter your email' : 'أدخل بريدك الإلكتروني'}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setResetEmail('');
                      }}
                      className="flex-1 h-11"
                    >
                      {language === 'en' ? 'Cancel' : 'إلغاء'}
                    </Button>
                    <Button type="submit" disabled={loading} className="flex-1 h-11">
                      {loading
                        ? (language === 'en' ? 'Sending...' : 'جاري الإرسال...')
                        : (language === 'en' ? 'Send Reset Link' : 'إرسال رابط إعادة التعيين')}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}