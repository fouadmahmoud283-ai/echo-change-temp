import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import ProjectsTable from '@/components/Projects/ProjectsTable';
import AddProjectDialog from '@/components/Projects/AddProjectDialog';
import AuthGuard from '@/components/Projects/AuthGuard';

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
        <AuthGuard
          fallback={
            <Button disabled>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Add Project' : 'إضافة مشروع'}
            </Button>
          }
        >
          <AddProjectDialog>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Add Project' : 'إضافة مشروع'}
            </Button>
          </AddProjectDialog>
        </AuthGuard>
      </div>

      {/* Projects Table */}
      <ProjectsTable />
    </div>
  );
}