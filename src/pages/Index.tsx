import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemAdminSetup } from '@/hooks/useSystemAdminSetup';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, BarChart3, Users, Target, Menu, X } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();
  const { language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const { needsSetup, isLoading: isCheckingSetup } = useSystemAdminSetup();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // If setup is needed, redirect to setup page
    if (!isCheckingSetup && needsSetup) {
      navigate('/setup');
      return;
    }

    // If user is logged in, redirect to dashboard
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, needsSetup, isCheckingSetup, navigate]);

  if (loading || isCheckingSetup) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 sm:h-24 sm:w-24 md:h-32 md:w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground text-sm sm:text-base">
            {language === 'en' ? 'Loading...' : 'جاري التحميل...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 transition-all duration-300">
      {/* Navigation Header */}
      <header className="relative z-50">
        <nav className="px-4 sm:px-6 lg:px-8 py-3 sm:py-4 md:py-6">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Logo/Title */}
            <div className="flex-1">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-primary">
                {language === 'en' ? 'Inpakt' : 'إنباكت'}
              </h2>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center space-x-4 rtl:space-x-reverse">
              <Button variant="outline" size="sm" onClick={toggleLanguage} className="transition-all duration-200">
                <Globe className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                {language === 'en' ? 'العربية' : 'English'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/auth')}>
                {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
              </Button>
              <Button size="sm" onClick={() => navigate('/auth')}>
                {language === 'en' ? 'Get Started' : 'ابدأ الآن'}
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <div className="sm:hidden">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="transition-all duration-200"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="sm:hidden mt-4 pb-4 border-t border-border/50 animate-in slide-in-from-top-2 duration-200">
              <div className="flex flex-col space-y-3 pt-4">
                <Button variant="outline" size="sm" onClick={toggleLanguage} className="w-full justify-center">
                  <Globe className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'en' ? 'العربية' : 'English'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => navigate('/auth')} className="w-full">
                  {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
                </Button>
                <Button size="sm" onClick={() => navigate('/auth')} className="w-full">
                  {language === 'en' ? 'Get Started' : 'ابدأ الآن'}
                </Button>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12 lg:py-16">
        <section className="text-center max-w-4xl mx-auto mb-16 lg:mb-24">
          <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent leading-[1.2] sm:leading-tight transition-all duration-300">
            {language === 'en' 
              ? 'Social Impact Tracking Platform' 
              : 'منصة تتبع التأثير الاجتماعي'
            }
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed px-4 sm:px-0">
            {language === 'en'
              ? 'Monitor, measure, and maximize your social impact with our comprehensive platform designed for NGOs, foundations, and social enterprises.'
              : 'راقب واقيس وزد من تأثيرك الاجتماعي مع منصتنا الشاملة المصممة للمنظمات غير الحكومية والمؤسسات والمشاريع الاجتماعية.'
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center max-w-xs sm:max-w-none mx-auto px-4 sm:px-0">
            <Button size="lg" onClick={() => navigate('/auth')} className="w-full sm:w-auto transition-all duration-200 hover:scale-105">
              {language === 'en' ? 'Get Started' : 'ابدأ الآن'}
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/auth')} className="w-full sm:w-auto transition-all duration-200 hover:scale-105">
              {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section>
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 transition-all duration-300">
              {language === 'en' ? 'Platform Features' : 'ميزات المنصة'}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base lg:text-lg px-4 sm:px-0">
              {language === 'en'
                ? 'Everything you need to track and improve your social impact'
                : 'كل ما تحتاجه لتتبع وتحسين تأثيرك الاجتماعي'
              }
            </p>
          </div>

          <div className="grid gap-4 sm:gap-6 md:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto px-2 sm:px-0">
            <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 h-full min-h-[280px] sm:min-h-[300px]">
              <CardHeader className="pb-4">
                <BarChart3 className="h-10 w-10 sm:h-12 sm:w-12 text-primary mb-3 sm:mb-4 transition-transform duration-300 hover:scale-110" />
                <CardTitle className="text-lg sm:text-xl">
                  {language === 'en' ? 'Project Management' : 'إدارة المشاريع'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm sm:text-base leading-relaxed">
                  {language === 'en'
                    ? 'Track project progress, budgets, timelines, and outcomes with comprehensive dashboards and reporting tools.'
                    : 'تتبع تقدم المشاريع والميزانيات والجداول الزمنية والنتائج باستخدام لوحات معلومات وأدوات تقارير شاملة.'
                  }
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 h-full min-h-[280px] sm:min-h-[300px]">
              <CardHeader className="pb-4">
                <Users className="h-10 w-10 sm:h-12 sm:w-12 text-primary mb-3 sm:mb-4 transition-transform duration-300 hover:scale-110" />
                <CardTitle className="text-lg sm:text-xl">
                  {language === 'en' ? 'Impact Measurement' : 'قياس التأثير'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm sm:text-base leading-relaxed">
                  {language === 'en'
                    ? 'Measure and analyze your social impact with SDG indicators, custom metrics, and automated data collection.'
                    : 'قس وحلل تأثيرك الاجتماعي باستخدام مؤشرات أهداف التنمية المستدامة والمقاييس المخصصة وجمع البيانات الآلي.'
                  }
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 h-full md:col-span-2 lg:col-span-1 min-h-[280px] sm:min-h-[300px]">
              <CardHeader className="pb-4">
                <Target className="h-10 w-10 sm:h-12 sm:w-12 text-primary mb-3 sm:mb-4 transition-transform duration-300 hover:scale-110" />
                <CardTitle className="text-lg sm:text-xl">
                  {language === 'en' ? 'AI-Powered Insights' : 'رؤى مدعومة بالذكاء الاصطناعي'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm sm:text-base leading-relaxed">
                  {language === 'en'
                    ? 'Get intelligent recommendations and automated reporting to optimize your programs and maximize impact.'
                    : 'احصل على توصيات ذكية وتقارير آلية لتحسين برامجك وزيادة التأثير إلى أقصى حد.'
                  }
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
