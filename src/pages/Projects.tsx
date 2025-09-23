import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function Projects() {
  const { language } = useLanguage();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            {language === 'en' ? 'Projects' : 'المشاريع'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'Manage your social impact projects and track their progress.' 
              : 'إدارة مشاريع التأثير الاجتماعي وتتبع تقدمها.'
            }
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Project' : 'إضافة مشروع'}
        </Button>
      </div>

      {/* Projects Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Your Projects' : 'مشاريعك'}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? 'All your social impact projects in one place' 
              : 'جميع مشاريع التأثير الاجتماعي في مكان واحد'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-12">
            {language === 'en' 
              ? 'No projects yet. Create your first project to get started!' 
              : 'لا توجد مشاريع بعد. أنشئ مشروعك الأول للبدء!'
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}