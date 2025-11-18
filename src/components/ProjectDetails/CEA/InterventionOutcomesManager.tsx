import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, Link as LinkIcon } from 'lucide-react';
import { useCEAInterventionOutcomes } from '@/hooks/useCEAInterventionOutcomes';
import { useIndicators } from '@/hooks/useIndicators';
import type { CEAInterventionOutcome } from '@/types/cea';

interface InterventionOutcomesManagerProps {
  interventionId: string;
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function InterventionOutcomesManager({
  interventionId,
  projectId,
  open,
  onOpenChange,
}: InterventionOutcomesManagerProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const { outcomes, createOutcome, deleteOutcome } = useCEAInterventionOutcomes(interventionId);
  const { indicators } = useIndicators(projectId);

  const [formData, setFormData] = useState<Partial<CEAInterventionOutcome>>({
    intervention_id: interventionId,
    outcome_type: 'health',
    outcome_measure: '',
    unit: '',
    baseline_value: undefined,
    target_value: undefined,
    actual_value: undefined,
    data_source: '',
    linked_indicator_id: undefined,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.outcome_measure || !formData.unit) {
      return;
    }

    createOutcome.mutate({
      intervention_id: interventionId,
      outcome_type: formData.outcome_type!,
      outcome_measure: formData.outcome_measure,
      unit: formData.unit,
      baseline_value: formData.baseline_value,
      target_value: formData.target_value,
      actual_value: formData.actual_value,
      data_source: formData.data_source,
      linked_indicator_id: formData.linked_indicator_id,
    });

    setFormData({
      intervention_id: interventionId,
      outcome_type: 'health',
      outcome_measure: '',
      unit: '',
      baseline_value: undefined,
      target_value: undefined,
      actual_value: undefined,
      data_source: '',
      linked_indicator_id: undefined,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm(t.confirmDelete || 'Are you sure you want to delete this outcome?')) {
      deleteOutcome.mutate(id);
    }
  };

  const linkedIndicator = (linkedId: string | undefined) => {
    if (!linkedId) return null;
    return indicators?.find(i => i.id === linkedId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.outcomes}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add Outcome Form */}
          <form onSubmit={handleSubmit} className="space-y-4 border rounded-lg p-4">
            <h3 className="font-semibold">{t.addOutcome}</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t.outcomeType}</Label>
                <Select
                  value={formData.outcome_type}
                  onValueChange={(value) => setFormData({ ...formData, outcome_type: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(t.outcomeTypes).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{t.linkIndicator}</Label>
                <Select
                  value={formData.linked_indicator_id || 'none'}
                  onValueChange={(value) => setFormData({ ...formData, linked_indicator_id: value === 'none' ? undefined : value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t.selectIndicator} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      {language === 'en' ? 'None' : 'لا شيء'}
                    </SelectItem>
                    {indicators?.map((indicator) => (
                      <SelectItem key={indicator.id} value={indicator.id}>
                        {indicator.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2">
                <Label>{t.outcomeMeasure}</Label>
                <Input
                  value={formData.outcome_measure}
                  onChange={(e) => setFormData({ ...formData, outcome_measure: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., Lives saved, Students graduated' : 'مثل: الأرواح المنقذة، الطلاب المتخرجون'}
                  required
                />
              </div>

              <div>
                <Label>{t.unit}</Label>
                <Input
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., persons, %' : 'مثل: أشخاص، %'}
                  required
                />
              </div>

              <div>
                <Label>{t.dataSource}</Label>
                <Input
                  value={formData.data_source}
                  onChange={(e) => setFormData({ ...formData, data_source: e.target.value })}
                  placeholder={language === 'en' ? 'Data source' : 'مصدر البيانات'}
                />
              </div>

              <div>
                <Label>{t.baselineValue}</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.baseline_value || ''}
                  onChange={(e) => setFormData({ ...formData, baseline_value: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>

              <div>
                <Label>{t.targetValue}</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.target_value || ''}
                  onChange={(e) => setFormData({ ...formData, target_value: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>

              <div>
                <Label>{t.actualValue}</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.actual_value || ''}
                  onChange={(e) => setFormData({ ...formData, actual_value: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>
            </div>

            <Button type="submit">
              <Plus className="h-4 w-4 mr-2" />
              {t.addOutcome}
            </Button>
          </form>

          {/* Outcomes List */}
          <div>
            <h3 className="font-semibold mb-2">{t.outcomes}</h3>
            {outcomes && outcomes.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.outcomeType}</TableHead>
                    <TableHead>{t.outcomeMeasure}</TableHead>
                    <TableHead>{t.unit}</TableHead>
                    <TableHead>{t.baselineValue}</TableHead>
                    <TableHead>{t.targetValue}</TableHead>
                    <TableHead>{t.actualValue}</TableHead>
                    <TableHead>{t.linkedIndicator}</TableHead>
                    <TableHead>{t.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {outcomes.map((outcome) => {
                    const indicator = linkedIndicator(outcome.linked_indicator_id);
                    return (
                      <TableRow key={outcome.id}>
                        <TableCell>{t.outcomeTypes[outcome.outcome_type]}</TableCell>
                        <TableCell>{outcome.outcome_measure}</TableCell>
                        <TableCell>{outcome.unit}</TableCell>
                        <TableCell>{outcome.baseline_value || '-'}</TableCell>
                        <TableCell>{outcome.target_value || '-'}</TableCell>
                        <TableCell>{outcome.actual_value || '-'}</TableCell>
                        <TableCell>
                          {indicator ? (
                            <div className="flex items-center gap-1">
                              <LinkIcon className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{indicator.name}</span>
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(outcome.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <p className="text-muted-foreground text-sm">
                {language === 'en' ? 'No outcomes added yet' : 'لم يتم إضافة نتائج بعد'}
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
