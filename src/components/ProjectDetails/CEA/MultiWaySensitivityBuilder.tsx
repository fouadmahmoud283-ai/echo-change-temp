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
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { CEAIntervention, CEAInterventionCost, CEAInterventionOutcome } from '@/types/cea';
import type { MultiWayParameter, ProbabilityDistribution, ScenarioDefinition } from '@/utils/ceaCalculations';

interface MultiWaySensitivityBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intervention: CEAIntervention;
  costs: CEAInterventionCost[];
  outcomes: CEAInterventionOutcome[];
  onSubmit: (config: MultiWayAnalysisConfig) => void;
}

export interface MultiWayAnalysisConfig {
  analysisType: 'multi-way' | 'probability' | 'scenario';
  parameters: Array<MultiWayParameter & { distribution?: ProbabilityDistribution }>;
  scenarios?: ScenarioDefinition[];
  iterations?: number;
}

interface ParameterConfig extends MultiWayParameter {
  selected: boolean;
  variationPercent: number;
  distribution?: ProbabilityDistribution;
}

export default function MultiWaySensitivityBuilder({
  open,
  onOpenChange,
  intervention,
  costs,
  outcomes,
  onSubmit,
}: MultiWaySensitivityBuilderProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  
  const [analysisType, setAnalysisType] = useState<'multi-way' | 'probability' | 'scenario'>('multi-way');
  const [parameters, setParameters] = useState<ParameterConfig[]>([]);
  const [iterations, setIterations] = useState(1000);

  useEffect(() => {
    if (open) {
      // Initialize parameters
      const costParams: ParameterConfig[] = costs.map(cost => ({
        parameterId: cost.id,
        parameterName: cost.description || 'Cost',
        baseValue: cost.amount,
        minValue: cost.amount,
        maxValue: cost.amount,
        parameterType: 'cost' as const,
        interventionId: intervention.id,
        selected: false,
        variationPercent: 20,
        distribution: {
          type: 'normal' as const,
          mean: cost.amount,
          stdDev: cost.amount * 0.1,
          min: cost.amount * 0.5,
          max: cost.amount * 1.5,
        },
      }));

      const outcomeParams: ParameterConfig[] = outcomes.map(outcome => ({
        parameterId: outcome.id,
        parameterName: outcome.outcome_measure,
        baseValue: outcome.target_value || outcome.actual_value || 0,
        minValue: outcome.target_value || outcome.actual_value || 0,
        maxValue: outcome.target_value || outcome.actual_value || 0,
        parameterType: 'outcome' as const,
        interventionId: intervention.id,
        selected: false,
        variationPercent: 20,
        distribution: {
          type: 'normal' as const,
          mean: outcome.target_value || outcome.actual_value || 0,
          stdDev: (outcome.target_value || outcome.actual_value || 0) * 0.1,
          min: (outcome.target_value || outcome.actual_value || 0) * 0.5,
          max: (outcome.target_value || outcome.actual_value || 0) * 1.5,
        },
      }));

      setParameters([...costParams, ...outcomeParams]);
    }
  }, [open, costs, outcomes, intervention.id]);

  const handleToggleParameter = (parameterId: string) => {
    setParameters(params =>
      params.map(p =>
        p.parameterId === parameterId ? { ...p, selected: !p.selected } : p
      )
    );
  };

  const handleVariationChange = (parameterId: string, variation: number) => {
    setParameters(params =>
      params.map(p => {
        if (p.parameterId === parameterId) {
          const minValue = p.baseValue * (1 - variation / 100);
          const maxValue = p.baseValue * (1 + variation / 100);
          return {
            ...p,
            variationPercent: variation,
            minValue,
            maxValue,
            distribution: {
              ...p.distribution!,
              mean: p.baseValue,
              stdDev: p.baseValue * (variation / 300),
              min: minValue,
              max: maxValue,
            },
          };
        }
        return p;
      })
    );
  };

  const handleDistributionTypeChange = (parameterId: string, type: 'normal' | 'uniform' | 'triangular') => {
    setParameters(params =>
      params.map(p => {
        if (p.parameterId === parameterId && p.distribution) {
          return {
            ...p,
            distribution: {
              ...p.distribution,
              type,
              mode: type === 'triangular' ? p.baseValue : undefined,
            },
          };
        }
        return p;
      })
    );
  };

  const handleSubmit = () => {
    const selectedParams = parameters.filter(p => p.selected);
    
    if (analysisType === 'multi-way' && selectedParams.length !== 2) {
      alert(language === 'ar' 
        ? 'يرجى اختيار معلمتين بالضبط للتحليل متعدد الاتجاهات'
        : 'Please select exactly 2 parameters for multi-way analysis');
      return;
    }
    
    if (selectedParams.length === 0) {
      alert(language === 'ar' 
        ? 'يرجى اختيار معلمة واحدة على الأقل'
        : 'Please select at least one parameter');
      return;
    }

    const config: MultiWayAnalysisConfig = {
      analysisType,
      parameters: selectedParams,
      iterations: analysisType === 'probability' ? iterations : undefined,
    };

    onSubmit(config);
    onOpenChange(false);
  };

  const selectedCount = parameters.filter(p => p.selected).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{t.multiWaySensitivity}</DialogTitle>
          <DialogDescription>
            {t.multiWaySensitivityDescription}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={analysisType} onValueChange={(v) => setAnalysisType(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="multi-way">{t.multiWayAnalysis}</TabsTrigger>
            <TabsTrigger value="probability">{t.probabilityAnalysis}</TabsTrigger>
            <TabsTrigger value="scenario">{t.scenarioAnalysis}</TabsTrigger>
          </TabsList>

          <TabsContent value="multi-way" className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {t.multiWayAnalysisDescription}
            </div>
          </TabsContent>

          <TabsContent value="probability" className="space-y-4">
            <div className="space-y-2">
              <Label>{t.monteCarloIterations}</Label>
              <Input
                type="number"
                value={iterations}
                onChange={(e) => setIterations(parseInt(e.target.value))}
                min={100}
                max={10000}
              />
              <p className="text-xs text-muted-foreground">
                {t.iterationsDescription}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="scenario" className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {t.scenarioAnalysisDescription}
            </div>
          </TabsContent>
        </Tabs>

        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            <div className="text-sm font-medium">
              {t.selectedParameters}: {selectedCount}
              {analysisType === 'multi-way' && ' / 2'}
            </div>

            {parameters.map((param) => (
              <Card key={param.parameterId} className={param.selected ? 'border-primary' : ''}>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={param.selected}
                        onCheckedChange={() => handleToggleParameter(param.parameterId)}
                        disabled={!param.selected && analysisType === 'multi-way' && selectedCount >= 2}
                      />
                      <div>
                        <Label className="font-medium">{param.parameterName}</Label>
                        <p className="text-sm text-muted-foreground">
                          {t.baseValue}: {param.baseValue.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs px-2 py-1 rounded-md bg-muted">
                      {param.parameterType === 'cost' ? t.cost : t.outcome}
                    </div>
                  </div>

                  {param.selected && (
                    <div className="space-y-4 pl-6 border-l-2 border-primary/20">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{t.variation} (%)</Label>
                          <Input
                            type="number"
                            value={param.variationPercent}
                            onChange={(e) => handleVariationChange(param.parameterId, parseFloat(e.target.value))}
                            min={0}
                            max={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{t.range}</Label>
                          <div className="text-sm">
                            {param.minValue.toFixed(2)} - {param.maxValue.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      {analysisType === 'probability' && (
                        <div className="space-y-2">
                          <Label>{t.distributionType}</Label>
                          <Select
                            value={param.distribution?.type}
                            onValueChange={(value) => handleDistributionTypeChange(param.parameterId, value as any)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="normal">{t.normalDistribution}</SelectItem>
                              <SelectItem value="uniform">{t.uniformDistribution}</SelectItem>
                              <SelectItem value="triangular">{t.triangularDistribution}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t.cancel}
          </Button>
          <Button onClick={handleSubmit}>
            {t.runAnalysis}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
