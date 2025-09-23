import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { BarChart3, Users, FolderOpen, Target } from 'lucide-react';

const stats = [
  {
    title: { en: 'Total Projects', ar: 'إجمالي المشاريع' },
    value: '24',
    icon: FolderOpen,
    description: { en: 'Active and completed projects', ar: 'المشاريع النشطة والمكتملة' }
  },
  {
    title: { en: 'Beneficiaries Reached', ar: 'المستفيدين المشمولين' },
    value: '12,847',
    icon: Users,
    description: { en: 'Total people impacted', ar: 'إجمالي الأشخاص المتأثرين' }
  },
  {
    title: { en: 'SDG Goals', ar: 'أهداف التنمية المستدامة' },
    value: '8',
    icon: Target,
    description: { en: 'Sustainable Development Goals addressed', ar: 'أهداف التنمية المستدامة المعالجة' }
  },
  {
    title: { en: 'Total Budget', ar: 'إجمالي الميزانية' },
    value: '$2.4M',
    icon: BarChart3,
    description: { en: 'Across all projects', ar: 'عبر جميع المشاريع' }
  }
];

export default function Dashboard() {
  const { language, isRTL } = useLanguage();

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {language === 'en' ? 'Dashboard' : 'لوحة التحكم'}
        </h1>
        <p className="text-muted-foreground">
          {language === 'en' 
            ? 'Track your social impact and monitor project progress.' 
            : 'تتبع تأثيرك الاجتماعي ومراقبة تقدم المشاريع.'
          }
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title[language]}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description[language]}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Recent Projects' : 'المشاريع الحديثة'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Your latest project updates' 
                : 'آخر تحديثات مشاريعك'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Placeholder for recent projects */}
              <div className="text-center text-muted-foreground py-8">
                {language === 'en' 
                  ? 'No projects yet. Create your first project to get started!' 
                  : 'لا توجد مشاريع بعد. أنشئ مشروعك الأول للبدء!'
                }
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Impact Overview' : 'نظرة عامة على التأثير'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Your social impact metrics' 
                : 'مقاييس تأثيرك الاجتماعي'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Placeholder for impact metrics */}
              <div className="text-center text-muted-foreground py-8">
                {language === 'en' 
                  ? 'Impact data will appear here once you start adding projects and indicators.' 
                  : 'ستظهر بيانات التأثير هنا بمجرد البدء في إضافة المشاريع والمؤشرات.'
                }
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}