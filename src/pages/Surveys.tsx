import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function Surveys() {
  const { language } = useLanguage();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            {language === 'en' ? 'Surveys' : 'الاستطلاعات'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'Create and manage surveys to collect data from beneficiaries.' 
              : 'إنشاء وإدارة الاستطلاعات لجمع البيانات من المستفيدين.'
            }
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Create Survey' : 'إنشاء استطلاع'}
        </Button>
      </div>

      {/* Surveys Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Your Surveys' : 'استطلاعاتك'}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? 'Data collection surveys for your projects' 
              : 'استطلاعات جمع البيانات لمشاريعك'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-12">
            {language === 'en' 
              ? 'No surveys yet. Create your first survey to start collecting data!' 
              : 'لا توجد استطلاعات بعد. أنشئ استطلاعك الأول لبدء جمع البيانات!'
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}