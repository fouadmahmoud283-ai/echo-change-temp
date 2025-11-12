import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useCEAInterventions } from '@/hooks/useCEAInterventions';
import CEADashboard from './CEA/CEADashboard';
import InterventionList from './CEA/InterventionList';
import InterventionForm from './CEA/InterventionForm';
import type { CEAIntervention } from '@/types/cea';

interface ProjectCEAProps {
  project: any;
}

export default function ProjectCEA({ project }: ProjectCEAProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIntervention, setEditingIntervention] = useState<CEAIntervention | undefined>();

  const {
    interventions,
    isLoading,
    createIntervention,
    updateIntervention,
    deleteIntervention,
  } = useCEAInterventions(project.id);

  const handleSubmit = (data: any) => {
    if (editingIntervention) {
      updateIntervention.mutate({ id: editingIntervention.id, ...data });
    } else {
      createIntervention.mutate(data);
    }
    setIsFormOpen(false);
    setEditingIntervention(undefined);
  };

  const handleEdit = (intervention: CEAIntervention) => {
    setEditingIntervention(intervention);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteIntervention.mutate(id);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t.cea}</h2>
          <p className="text-muted-foreground">
            {language === 'en'
              ? 'Compare costs and outcomes of different interventions to make informed decisions'
              : 'قارن التكاليف والنتائج لمختلف التدخلات لاتخاذ قرارات مستنيرة'}
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t.addIntervention}
        </Button>
      </div>

      <CEADashboard interventions={interventions || []} />

      <div>
        <h3 className="text-lg font-semibold mb-4">{t.interventions}</h3>
        <InterventionList
          interventions={interventions || []}
          projectId={project.id}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      <InterventionForm
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingIntervention(undefined);
        }}
        intervention={editingIntervention}
        projectId={project.id}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
