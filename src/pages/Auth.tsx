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
  const { signIn, signUp, user } = useAuth();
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Language Toggle */}
        <div className="flex justify-center">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={toggleLanguage}
            className="mb-4"
          >
            <Globe className="h-4 w-4 mr-2" />
            {language === 'en' ? 'العربية' : 'English'}
          </Button>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {language === 'en' ? 'Inpakt Platform' : 'منصة إنباكت'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Social Impact Tracking Platform' 
                : 'منصة تتبع التأثير الاجتماعي'
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">
                  {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
                </TabsTrigger>
                <TabsTrigger value="signup">
                  {language === 'en' ? 'Sign Up' : 'إنشاء حساب'}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">
                      {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                    </Label>
                    <Input
                      id="signin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">
                      {language === 'en' ? 'Password' : 'كلمة المرور'}
                    </Label>
                    <Input
                      id="signin-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={loading}
                  >
                    {loading 
                      ? (language === 'en' ? 'Signing in...' : 'جاري تسجيل الدخول...') 
                      : (language === 'en' ? 'Sign In' : 'تسجيل الدخول')
                    }
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">
                      {language === 'en' ? 'Full Name' : 'الاسم الكامل'}
                    </Label>
                    <Input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">
                      {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">
                      {language === 'en' ? 'Password' : 'كلمة المرور'}
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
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
      </div>
    </div>
  );
}