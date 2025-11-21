import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WellbeingMeasurement } from "@/types/wellbeing";
import { calculateSignificance, calculateEffectSize } from "@/utils/wellbeingAnalytics";
import { CheckCircle2, XCircle, AlertCircle, BarChart3 } from "lucide-react";

interface StatisticalSignificanceProps {
  baselineMeasurements: WellbeingMeasurement[];
  interventionMeasurements: WellbeingMeasurement[];
  indicatorName: string;
}

export const StatisticalSignificance = ({ 
  baselineMeasurements, 
  interventionMeasurements,
  indicatorName 
}: StatisticalSignificanceProps) => {
  if (!baselineMeasurements?.length || !interventionMeasurements?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Statistical Significance</CardTitle>
          <CardDescription>Insufficient data for comparison</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Both baseline and intervention measurements are required.
          </p>
        </CardContent>
      </Card>
    );
  }

  const baselineValues = baselineMeasurements.map(m => m.measured_value);
  const interventionValues = interventionMeasurements.map(m => m.measured_value);

  const significance = calculateSignificance(baselineValues, interventionValues);
  const effectSize = calculateEffectSize(baselineValues, interventionValues);

  const getEffectSizeInterpretation = (d: number) => {
    const absD = Math.abs(d);
    if (absD < 0.2) return 'Negligible';
    if (absD < 0.5) return 'Small';
    if (absD < 0.8) return 'Medium';
    return 'Large';
  };

  const baselineMean = baselineValues.reduce((a, b) => a + b, 0) / baselineValues.length;
  const interventionMean = interventionValues.reduce((a, b) => a + b, 0) / interventionValues.length;
  const percentChange = ((interventionMean - baselineMean) / baselineMean) * 100;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Statistical Significance Testing
            </CardTitle>
            <CardDescription>{indicatorName}</CardDescription>
          </div>
          {significance.isSignificant ? (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Significant
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <XCircle className="h-3 w-3" />
              Not Significant
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-border p-3 space-y-2">
            <p className="text-xs text-muted-foreground">Baseline Period</p>
            <p className="text-2xl font-bold">{baselineMean.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">n = {baselineValues.length}</p>
          </div>
          <div className="rounded-lg border border-border p-3 space-y-2">
            <p className="text-xs text-muted-foreground">Intervention Period</p>
            <p className="text-2xl font-bold">{interventionMean.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">n = {interventionValues.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">P-Value</p>
            <p className="text-sm font-medium">{significance.pValue.toFixed(4)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Confidence</p>
            <p className="text-sm font-medium">{significance.confidenceLevel.toFixed(1)}%</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Change</p>
            <p className={`text-sm font-medium ${percentChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {percentChange > 0 ? '+' : ''}{percentChange.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-border p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Effect Size (Cohen's d)</p>
            <Badge variant="outline">{getEffectSizeInterpretation(effectSize)}</Badge>
          </div>
          <p className="text-lg font-bold">{effectSize.toFixed(3)}</p>
        </div>

        <div className={`rounded-lg border p-3 ${
          significance.isSignificant 
            ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900' 
            : 'bg-muted/50 border-border'
        }`}>
          <div className="flex items-start gap-2">
            {significance.isSignificant ? (
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
            )}
            <div className="space-y-1">
              <p className="text-xs font-medium">Statistical Interpretation</p>
              <p className="text-xs text-muted-foreground">
                {significance.isSignificant ? (
                  <>
                    The intervention shows a <strong>statistically significant {significance.effect}</strong> effect 
                    (p = {significance.pValue.toFixed(4)}, α = 0.05) with a <strong>{getEffectSizeInterpretation(effectSize).toLowerCase()} effect size</strong> (d = {effectSize.toFixed(3)}). 
                    {significance.effect === 'positive' && ' This indicates meaningful improvement in well-being.'}
                    {significance.effect === 'negative' && ' This suggests a concerning decline that requires attention.'}
                  </>
                ) : (
                  <>
                    The observed difference is <strong>not statistically significant</strong> (p = {significance.pValue.toFixed(4)} {'>'} 0.05). 
                    More data may be needed to detect a reliable effect, or the intervention may have limited impact on this indicator.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>• P-value {'<'} 0.05 indicates statistical significance at 95% confidence level</p>
          <p>• Cohen's d: |d| {'<'} 0.2 = Negligible, 0.2-0.5 = Small, 0.5-0.8 = Medium, {'>'}0.8 = Large</p>
        </div>
      </CardContent>
    </Card>
  );
};
