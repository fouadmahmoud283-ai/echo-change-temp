import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ceaTranslations } from '@/translations/cea';
import type { CEAIntervention } from '@/types/cea';

interface InterventionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intervention?: CEAIntervention;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function InterventionForm({
  open,
  onOpenChange,
  intervention,
  onSubmit,
  isLoading,
}: InterventionFormProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  
  const [formData, setFormData] = useState({
    name: intervention?.name || '',
    name_ar: intervention?.name_ar || '',
    description: intervention?.description || '',
    description_ar: intervention?.description_ar || '',
    intervention_type: intervention?.intervention_type || 'program',
    target_population: intervention?.target_population || '',
    status: intervention?.status || 'planned',
    start_date: intervention?.start_date || '',
    end_date: intervention?.end_date || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      target_population: formData.target_population ? parseInt(formData.target_population as any) : null,
    };
    
    if (intervention) {
      onSubmit({ id: intervention.id, ...submitData });
    } else {
      onSubmit(submitData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {intervention ? t.editIntervention : t.addIntervention}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t.name} *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name_ar">{t.nameAr}</Label>
              <Input
                id="name_ar"
                value={formData.name_ar}
                onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                dir="rtl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t.description}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description_ar">{t.descriptionAr}</Label>
            <Textarea
              id="description_ar"
              value={formData.description_ar}
              onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
              rows={3}
              dir="rtl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="intervention_type">{t.interventionType} *</Label>
              <Select
                value={formData.intervention_type}
                onValueChange={(value) => setFormData({ ...formData, intervention_type: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="program">{t.program}</SelectItem>
                  <SelectItem value="service">{t.service}</SelectItem>
                  <SelectItem value="activity">{t.activity}</SelectItem>
                  <SelectItem value="policy">{t.policy}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">{t.status} *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">{t.planned}</SelectItem>
                  <SelectItem value="active">{t.active}</SelectItem>
                  <SelectItem value="completed">{t.completed}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target_population">{t.targetPopulation}</Label>
              <Input
                id="target_population"
                type="number"
                value={formData.target_population}
                onChange={(e) => setFormData({ ...formData, target_population: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">{t.startDate}</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date">{t.endDate}</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t.cancel}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {t.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
