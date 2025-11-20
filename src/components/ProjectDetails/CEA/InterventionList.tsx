import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Edit, Trash2, TrendingUp, DollarSign, Target, Activity, Heart } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { useCEAInterventionOutcomes } from '@/hooks/useCEAInterventionOutcomes';
import InterventionCostsManager from './InterventionCostsManager';
import InterventionOutcomesManager from './InterventionOutcomesManager';
import { InterventionDetailsTabs } from './InterventionDetailsTabs';
import type { CEAIntervention } from '@/types/cea';

interface InterventionListProps {
  interventions: CEAIntervention[];
  projectId: string;
  onEdit: (intervention: CEAIntervention) => void;
  onDelete: (id: string) => void;
  onSensitivityAnalysis: (intervention: CEAIntervention) => void;
  onMultiWayAnalysis?: (intervention: CEAIntervention) => void;
}

export default function InterventionList({
  interventions,
  projectId,
  onEdit,
  onDelete,
  onSensitivityAnalysis,
  onMultiWayAnalysis,
}: InterventionListProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIntervention, setSelectedIntervention] = useState<CEAIntervention | null>(null);
  const [selectedInterventionForOutcomes, setSelectedInterventionForOutcomes] = useState<CEAIntervention | null>(null);
  const [selectedInterventionForDALYQALY, setSelectedInterventionForDALYQALY] = useState<CEAIntervention | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'completed':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'planned':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'program':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'service':
        return 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20';
      case 'activity':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'policy':
        return 'bg-pink-500/10 text-pink-500 border-pink-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  if (interventions.length === 0) {
    return (
      <div className="text-center py-12">
        <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">{t.noInterventions}</h3>
        <p className="text-muted-foreground">{t.noInterventionsDesc}</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.interventionName}</TableHead>
              <TableHead>{t.interventionType}</TableHead>
              <TableHead>{t.status}</TableHead>
              <TableHead>{t.targetPopulation}</TableHead>
              <TableHead>{t.startDate}</TableHead>
              <TableHead>{t.costs}</TableHead>
              <TableHead>{t.outcomes}</TableHead>
              <TableHead>DALY/QALY</TableHead>
              <TableHead className="text-right">{t.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {interventions.map((intervention) => (
              <TableRow key={intervention.id}>
                <TableCell className="font-medium">
                  {language === 'ar' && intervention.name_ar ? intervention.name_ar : intervention.name}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getTypeColor(intervention.intervention_type)}>
                    {t.types[intervention.intervention_type]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(intervention.status)}>
                    {t.statuses[intervention.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  {intervention.target_population?.toLocaleString() || '-'}
                </TableCell>
                <TableCell>
                  {intervention.start_date ? format(new Date(intervention.start_date), 'MMM d, yyyy') : '-'}
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => setSelectedIntervention(intervention)}>
                    <DollarSign className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'Manage' : 'إدارة'}
                  </Button>
                </TableCell>
                <TableCell>
                  <OutcomesCell interventionId={intervention.id} onClick={() => setSelectedInterventionForOutcomes(intervention)} />
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => setSelectedInterventionForDALYQALY(intervention)}>
                    <Heart className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'Health Impact' : 'الأثر الصحي'}
                  </Button>
                </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(intervention)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(intervention.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSensitivityAnalysis(intervention)}
                        title={t.sensitivityAnalysis}
                      >
                        <TrendingUp className="h-4 w-4" />
                      </Button>
                      {onMultiWayAnalysis && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onMultiWayAnalysis(intervention)}
                          title={t.multiWaySensitivity}
                        >
                          <Activity className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Delete Intervention?' : 'حذف التدخل؟'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en'
                ? 'This action cannot be undone. This will permanently delete the intervention and all associated data.'
                : 'لا يمكن التراجع عن هذا الإجراء. سيؤدي هذا إلى حذف التدخل وجميع البيانات المرتبطة به نهائيًا.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  onDelete(deleteId);
                  setDeleteId(null);
                }
              }}
            >
              {t.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!selectedIntervention} onOpenChange={(open) => !open && setSelectedIntervention(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {language === 'en' ? 'Manage Costs - ' : 'إدارة التكاليف - '}
              {selectedIntervention && (language === 'en' ? selectedIntervention.name : selectedIntervention.name_ar || selectedIntervention.name)}
            </DialogTitle>
          </DialogHeader>
          {selectedIntervention && (
            <InterventionCostsManager 
              interventionId={selectedIntervention.id} 
              projectId={projectId}
            />
          )}
        </DialogContent>
      </Dialog>

      {selectedInterventionForOutcomes && (
        <InterventionOutcomesManager
          interventionId={selectedInterventionForOutcomes.id}
          projectId={projectId}
          open={!!selectedInterventionForOutcomes}
          onOpenChange={(open) => !open && setSelectedInterventionForOutcomes(null)}
        />
      )}

      <Dialog open={!!selectedInterventionForDALYQALY} onOpenChange={(open) => !open && setSelectedInterventionForDALYQALY(null)}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {language === 'en' ? 'DALY & QALY Analysis - ' : 'تحليل السنوات المعدلة حسب الإعاقة والجودة - '}
              {selectedInterventionForDALYQALY && (language === 'en' ? selectedInterventionForDALYQALY.name : selectedInterventionForDALYQALY.name_ar || selectedInterventionForDALYQALY.name)}
            </DialogTitle>
          </DialogHeader>
          {selectedInterventionForDALYQALY && (
            <InterventionDetailsTabs 
              interventionId={selectedInterventionForDALYQALY.id} 
              projectId={selectedInterventionForDALYQALY.project_id}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function OutcomesCell({ interventionId, onClick }: { interventionId: string; onClick: () => void }) {
  const { outcomes } = useCEAInterventionOutcomes(interventionId);
  const { language } = useLanguage();

  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <Target className="h-4 w-4 mr-2" />
      {outcomes?.length || 0} {language === 'en' ? 'outcomes' : 'نتائج'}
    </Button>
  );
}
