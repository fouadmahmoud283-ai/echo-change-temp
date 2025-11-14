import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { CEAIntervention, CEAInterventionCost, CEAInterventionOutcome } from '@/types/cea';
import type { ParameterRange } from '@/utils/ceaCalculations';

interface SensitivityAnalysisBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intervention: CEAIntervention;
  costs: CEAInterventionCost[];
  outcomes: CEAInterventionOutcome[];
  onSubmit: (parameters: ParameterRange[]) => void;
}

interface ParameterConfig {
  id: string;
  name: string;
  baseValue: number;
  type: 'cost' | 'outcome';
  selected: boolean;
  variationPercent: number;
}

export default function SensitivityAnalysisBuilder({
  open,
  onOpenChange,
  intervention,
  costs,
  outcomes,
  onSubmit,
}: SensitivityAnalysisBuilderProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  
  const [parameters, setParameters] = useState<ParameterConfig[]>([]);

  useEffect(() => {
    if (open) {
      const costParams: ParameterConfig[] = costs.map(cost => ({
        id: cost.id,
        name: `${cost.description || cost.cost_category} (Cost)`,
        baseValue: cost.amount,
        type: 'cost' as const,
        selected: false,
        variationPercent: 20,
      }));

      const outcomeParams: ParameterConfig[] = outcomes.map(outcome => ({
        id: outcome.id,
        name: `${outcome.outcome_measure} (Outcome)`,
        baseValue: outcome.actual_value || outcome.target_value || 0,
        type: 'outcome' as const,
        selected: false,
        variationPercent: 20,
      }));

      setParameters([...costParams, ...outcomeParams]);
    }
  }, [open, costs, outcomes]);

  const handleToggleParameter = (id: string) => {
    setParameters(prev =>
      prev.map(p => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleVariationChange = (id: string, value: number) => {
    setParameters(prev =>
      prev.map(p => (p.id === id ? { ...p, variationPercent: value } : p))
    );
  };

  const handleSubmit = () => {
    const selectedParams = parameters.filter(p => p.selected);
    const parameterRanges: ParameterRange[] = selectedParams.map(p => ({
      parameterId: p.id,
      parameterName: p.name,
      baseValue: p.baseValue,
      minValue: p.baseValue * (1 - p.variationPercent / 100),
      maxValue: p.baseValue * (1 + p.variationPercent / 100),
      parameterType: p.type,
      interventionId: intervention.id,
    }));

    onSubmit(parameterRanges);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>{t.sensitivityAnalysis}</DialogTitle>
          <DialogDescription>
            {language === 'ar'
              ? 'حدد المعاملات لتحليل الحساسية وحدد نطاق التباين'
              : 'Select parameters for sensitivity analysis and define variation ranges'}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{intervention.name}</CardTitle>
                <CardDescription>
                  {language === 'ar'
                    ? 'حدد المعاملات التي تريد اختبار حساسيتها'
                    : 'Select parameters to test sensitivity'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {parameters.map((param) => (
                  <div key={param.id} className="space-y-2 p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={param.id}
                          checked={param.selected}
                          onCheckedChange={() => handleToggleParameter(param.id)}
                        />
                        <Label htmlFor={param.id} className="cursor-pointer">
                          {param.name}
                        </Label>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {language === 'ar' ? 'القيمة الأساسية:' : 'Base:'} {param.baseValue.toFixed(2)}
                      </span>
                    </div>

                    {param.selected && (
                      <div className="grid grid-cols-3 gap-4 mt-2">
                        <div className="space-y-2">
                          <Label className="text-xs">
                            {language === 'ar' ? 'نسبة التباين (%)' : 'Variation (%)'}
                          </Label>
                          <Input
                            type="number"
                            min="1"
                            max="100"
                            value={param.variationPercent}
                            onChange={(e) => handleVariationChange(param.id, Number(e.target.value))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">
                            {language === 'ar' ? 'القيمة المنخفضة' : 'Low Value'}
                          </Label>
                          <Input
                            type="number"
                            value={(param.baseValue * (1 - param.variationPercent / 100)).toFixed(2)}
                            disabled
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">
                            {language === 'ar' ? 'القيمة العالية' : 'High Value'}
                          </Label>
                          <Input
                            type="number"
                            value={(param.baseValue * (1 + param.variationPercent / 100)).toFixed(2)}
                            disabled
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!parameters.some(p => p.selected)}
          >
            {language === 'ar' ? 'تشغيل التحليل' : 'Run Analysis'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
