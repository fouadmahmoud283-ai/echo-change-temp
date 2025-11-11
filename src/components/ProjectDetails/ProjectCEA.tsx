import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ceaTranslations } from '@/translations/cea';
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
  const [formOpen, setFormOpen] = useState(false);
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
      updateIntervention.mutate(data, {
        onSuccess: () => {
          setFormOpen(false);
          setEditingIntervention(undefined);
        },
      });
    } else {
      createIntervention.mutate(
        { ...data, project_id: project.id },
        {
          onSuccess: () => {
            setFormOpen(false);
          },
        }
      );
    }
  };

  const handleEdit = (intervention: CEAIntervention) => {
    setEditingIntervention(intervention);
    setFormOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteIntervention.mutate(id);
  };

  const handleOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditingIntervention(undefined);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">{t.ceaAnalysis}</h2>
          <p className="text-muted-foreground">
            {language === 'en'
              ? 'Analyze and compare the cost-effectiveness of different interventions'
              : 'تحليل ومقارنة فعالية التكلفة للتدخلات المختلفة'}
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t.addIntervention}
        </Button>
      </div>

      <CEADashboard interventions={interventions || []} />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{t.interventions}</h3>
        <InterventionList
          interventions={interventions || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      <InterventionForm
        open={formOpen}
        onOpenChange={handleOpenChange}
        intervention={editingIntervention}
        onSubmit={handleSubmit}
        isLoading={createIntervention.isPending || updateIntervention.isPending}
      />
    </div>
  );
}
