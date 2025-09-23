import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, BarChart3, Users, Target } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();
  const { language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            {language === 'en' ? 'Loading...' : 'جاري التحميل...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10">
      {/* Hero Section */}
      <div className="relative">
        {/* Language Toggle */}
        <div className="absolute top-4 right-4 z-10">
          <Button variant="outline" size="sm" onClick={toggleLanguage}>
            <Globe className="h-4 w-4 mr-2" />
            {language === 'en' ? 'العربية' : 'English'}
          </Button>
        </div>

        <div className="container mx-auto px-4 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {language === 'en' 
                ? 'Social Impact Tracking Platform' 
                : 'منصة تتبع التأثير الاجتماعي'
              }
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {language === 'en'
                ? 'Monitor, measure, and maximize your social impact with our comprehensive platform designed for NGOs, foundations, and social enterprises.'
                : 'راقب واقيس وزد من تأثيرك الاجتماعي مع منصتنا الشاملة المصممة للمنظمات غير الحكومية والمؤسسات والمشاريع الاجتماعية.'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => navigate('/auth')}>
                {language === 'en' ? 'Get Started' : 'ابدأ الآن'}
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/auth')}>
                {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">
            {language === 'en' ? 'Platform Features' : 'ميزات المنصة'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {language === 'en'
              ? 'Everything you need to track and improve your social impact'
              : 'كل ما تحتاجه لتتبع وتحسين تأثيرك الاجتماعي'
            }
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-primary mb-4" />
              <CardTitle>
                {language === 'en' ? 'Project Management' : 'إدارة المشاريع'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                {language === 'en'
                  ? 'Track project progress, budgets, timelines, and outcomes with comprehensive dashboards and reporting tools.'
                  : 'تتبع تقدم المشاريع والميزانيات والجداول الزمنية والنتائج باستخدام لوحات معلومات وأدوات تقارير شاملة.'
                }
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-12 w-12 text-primary mb-4" />
              <CardTitle>
                {language === 'en' ? 'Impact Measurement' : 'قياس التأثير'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                {language === 'en'
                  ? 'Measure and analyze your social impact with SDG indicators, custom metrics, and automated data collection.'
                  : 'قس وحلل تأثيرك الاجتماعي باستخدام مؤشرات أهداف التنمية المستدامة والمقاييس المخصصة وجمع البيانات الآلي.'
                }
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Target className="h-12 w-12 text-primary mb-4" />
              <CardTitle>
                {language === 'en' ? 'AI-Powered Insights' : 'رؤى مدعومة بالذكاء الاصطناعي'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                {language === 'en'
                  ? 'Get intelligent recommendations and automated reporting to optimize your programs and maximize impact.'
                  : 'احصل على توصيات ذكية وتقارير آلية لتحسين برامجك وزيادة التأثير إلى أقصى حد.'
                }
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
