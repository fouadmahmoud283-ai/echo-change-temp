import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Check, User, Lock } from 'lucide-react';

const CompleteRegistration = () => {
  const { user, updatePassword } = useAuth();
  const { profile, updateProfile, completeRegistration } = useProfile();
  const { language } = useLanguage();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Profile form data
  const [name, setName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [languagePreference, setLanguagePreference] = useState('en');
  const [timezone, setTimezone] = useState('UTC');
  
  // Password form data
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    // If profile is loaded and already active, redirect to dashboard
    if (profile && profile.status === 'active') {
      navigate('/dashboard');
    }

    // Pre-fill form with existing profile data
    if (profile) {
      setName(profile.name || '');
      setJobTitle(profile.job_title || '');
      setPhone(profile.phone || '');
      setLanguagePreference(profile.language_preference || 'en');
      setTimezone(profile.timezone || 'UTC');
    }
  }, [user, profile, navigate]);

  const validatePassword = (pwd: string) => {
    return pwd.length >= 8 && 
           /[A-Z]/.test(pwd) && 
           /[a-z]/.test(pwd) && 
           /[0-9]/.test(pwd);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error(language === 'en' ? 'Name is required' : 'الاسم مطلوب');
      return;
    }

    setLoading(true);
    try {
      await updateProfile.mutateAsync({
        name: name.trim(),
        job_title: jobTitle.trim() || null,
        phone: phone.trim() || null,
        language_preference: languagePreference,
        timezone,
      });
      
      toast.success(language === 'en' ? 'Profile updated' : 'تم تحديث الملف الشخصي');
      setStep(2);
    } catch (error: any) {
      toast.error(error.message || (language === 'en' ? 'Failed to update profile' : 'فشل تحديث الملف الشخصي'));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error(language === 'en' ? 'Passwords do not match' : 'كلمات المرور غير متطابقة');
      return;
    }

    if (!validatePassword(password)) {
      toast.error(language === 'en' 
        ? 'Password must be at least 8 characters with uppercase, lowercase, and number' 
        : 'يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل مع حروف كبيرة وصغيرة ورقم');
      return;
    }

    setLoading(true);
    try {
      // Update password
      const { error } = await updatePassword(password);
      if (error) throw error;

      // Complete registration (update status to active)
      await completeRegistration();
      
      toast.success(language === 'en' ? 'Registration completed successfully!' : 'تم إكمال التسجيل بنجاح!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.message || (language === 'en' ? 'Failed to set password' : 'فشل تعيين كلمة المرور'));
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const t = {
    welcome: language === 'en' ? 'Welcome!' : 'مرحباً!',
    completeSetup: language === 'en' ? 'Complete Your Account Setup' : 'أكمل إعداد حسابك',
    invited: language === 'en' 
      ? `You've been invited to join ${profile?.organization || 'the organization'}` 
      : `تمت دعوتك للانضمام إلى ${profile?.organization || 'المنظمة'}`,
    step: language === 'en' ? 'Step' : 'الخطوة',
    of: language === 'en' ? 'of' : 'من',
    profileInfo: language === 'en' ? 'Profile Information' : 'معلومات الملف الشخصي',
    name: language === 'en' ? 'Full Name' : 'الاسم الكامل',
    jobTitle: language === 'en' ? 'Job Title' : 'المسمى الوظيفي',
    optional: language === 'en' ? 'Optional' : 'اختياري',
    phone: language === 'en' ? 'Phone Number' : 'رقم الهاتف',
    languagePref: language === 'en' ? 'Language Preference' : 'تفضيل اللغة',
    english: language === 'en' ? 'English' : 'الإنجليزية',
    arabic: language === 'en' ? 'Arabic' : 'العربية',
    timezone: language === 'en' ? 'Timezone' : 'المنطقة الزمنية',
    continue: language === 'en' ? 'Continue' : 'متابعة',
    setPassword: language === 'en' ? 'Set Your Password' : 'تعيين كلمة المرور',
    createPassword: language === 'en' ? 'Create a secure password for your account' : 'قم بإنشاء كلمة مرور آمنة لحسابك',
    password: language === 'en' ? 'Password' : 'كلمة المرور',
    confirmPassword: language === 'en' ? 'Confirm Password' : 'تأكيد كلمة المرور',
    passwordReqs: language === 'en' ? 'Password Requirements:' : 'متطلبات كلمة المرور:',
    req1: language === 'en' ? 'At least 8 characters' : 'على الأقل 8 أحرف',
    req2: language === 'en' ? 'One uppercase letter' : 'حرف كبير واحد',
    req3: language === 'en' ? 'One lowercase letter' : 'حرف صغير واحد',
    req4: language === 'en' ? 'One number' : 'رقم واحد',
    complete: language === 'en' ? 'Complete Registration' : 'إكمال التسجيل',
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-2 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-success text-success-foreground'}`}>
              {step === 1 ? <User className="h-5 w-5" /> : <Check className="h-5 w-5" />}
            </div>
            <div className="h-1 w-24 bg-border">
              <div className={`h-full bg-primary transition-all duration-300 ${step === 2 ? 'w-full' : 'w-0'}`} />
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              <Lock className="h-5 w-5" />
            </div>
          </div>
          
          <CardTitle className="text-2xl">{t.welcome}</CardTitle>
          <CardDescription>
            {t.invited}
            <br />
            <span className="text-sm text-muted-foreground">{t.step} {step} {t.of} 2</span>
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === 1 && (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t.name} *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.name}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobTitle">{t.jobTitle} ({t.optional})</Label>
                <Input
                  id="jobTitle"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder={t.jobTitle}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">{t.phone} ({t.optional})</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1234567890"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">{t.languagePref}</Label>
                <Select value={languagePreference} onValueChange={setLanguagePreference}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">{t.english}</SelectItem>
                    <SelectItem value="ar">{t.arabic}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">{t.timezone}</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                    <SelectItem value="Europe/London">London (GMT)</SelectItem>
                    <SelectItem value="Europe/Paris">Central European Time (CET)</SelectItem>
                    <SelectItem value="Asia/Dubai">Dubai (GST)</SelectItem>
                    <SelectItem value="Asia/Riyadh">Riyadh (AST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t.continue}
              </Button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{t.password} *</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t.confirmPassword} *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="bg-muted p-4 rounded-md space-y-2 text-sm">
                <p className="font-semibold">{t.passwordReqs}</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className={`h-4 w-4 ${password.length >= 8 ? 'text-success' : 'text-muted-foreground'}`} />
                    {t.req1}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`h-4 w-4 ${/[A-Z]/.test(password) ? 'text-success' : 'text-muted-foreground'}`} />
                    {t.req2}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`h-4 w-4 ${/[a-z]/.test(password) ? 'text-success' : 'text-muted-foreground'}`} />
                    {t.req3}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`h-4 w-4 ${/[0-9]/.test(password) ? 'text-success' : 'text-muted-foreground'}`} />
                    {t.req4}
                  </li>
                </ul>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t.complete}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CompleteRegistration;
