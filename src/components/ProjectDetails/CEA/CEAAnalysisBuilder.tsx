import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import type { CEAIntervention } from '@/types/cea';

interface CEAAnalysisBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  interventions: CEAIntervention[];
  onSubmit: (analysisData: AnalysisFormData) => void;
}

export interface AnalysisFormData {
  analysis_name: string;
  analysis_type: 'single' | 'comparative' | 'incremental';
  intervention_ids: string[];
  time_horizon: '1_year' | '5_years' | 'lifetime';
  discount_rate: number;
  perspective: 'societal' | 'healthcare' | 'organizational';
}

export default function CEAAnalysisBuilder({
  open,
  onOpenChange,
  interventions,
  onSubmit,
}: CEAAnalysisBuilderProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  const [formData, setFormData] = useState<AnalysisFormData>({
    analysis_name: '',
    analysis_type: 'comparative',
    intervention_ids: [],
    time_horizon: '1_year',
    discount_rate: 0.03,
    perspective: 'organizational',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onOpenChange(false);
    setFormData({
      analysis_name: '',
      analysis_type: 'comparative',
      intervention_ids: [],
      time_horizon: '1_year',
      discount_rate: 0.03,
      perspective: 'organizational',
    });
  };

  const toggleIntervention = (interventionId: string) => {
    setFormData((prev) => ({
      ...prev,
      intervention_ids: prev.intervention_ids.includes(interventionId)
        ? prev.intervention_ids.filter((id) => id !== interventionId)
        : [...prev.intervention_ids, interventionId],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.createAnalysis}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="analysis_name">{t.analysisName}</Label>
            <Input
              id="analysis_name"
              value={formData.analysis_name}
              onChange={(e) => setFormData({ ...formData, analysis_name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="analysis_type">{t.analysisType}</Label>
            <Select
              value={formData.analysis_type}
              onValueChange={(value: any) => setFormData({ ...formData, analysis_type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">{t.singleAnalysis}</SelectItem>
                <SelectItem value="comparative">{t.comparativeAnalysis}</SelectItem>
                <SelectItem value="incremental">{t.incrementalAnalysis}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t.selectInterventions}</Label>
            <div className="border rounded-lg p-4 space-y-2 max-h-48 overflow-y-auto">
              {interventions.map((intervention) => (
                <div key={intervention.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={intervention.id}
                    checked={formData.intervention_ids.includes(intervention.id)}
                    onCheckedChange={() => toggleIntervention(intervention.id)}
                  />
                  <Label htmlFor={intervention.id} className="cursor-pointer">
                    {intervention.name}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="time_horizon">{t.timeHorizon}</Label>
              <Select
                value={formData.time_horizon}
                onValueChange={(value: any) => setFormData({ ...formData, time_horizon: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1_year">{t.oneYear}</SelectItem>
                  <SelectItem value="5_years">{t.fiveYears}</SelectItem>
                  <SelectItem value="lifetime">{t.lifetime}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount_rate">{t.discountRate}</Label>
              <Input
                id="discount_rate"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={formData.discount_rate}
                onChange={(e) => setFormData({ ...formData, discount_rate: parseFloat(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="perspective">{t.perspective}</Label>
            <Select
              value={formData.perspective}
              onValueChange={(value: any) => setFormData({ ...formData, perspective: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="organizational">{t.organizational}</SelectItem>
                <SelectItem value="societal">{t.societal}</SelectItem>
                <SelectItem value="healthcare">{t.healthcare}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={formData.intervention_ids.length === 0}>
              {t.runAnalysis}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
