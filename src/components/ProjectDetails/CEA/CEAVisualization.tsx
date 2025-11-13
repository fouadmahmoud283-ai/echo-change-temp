import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ZAxis, ResponsiveContainer, Cell, ReferenceLine, Legend } from 'recharts';
import type { CEACalculationResult, ICERResult } from '@/utils/ceaCalculations';

interface CEAVisualizationProps {
  results: CEACalculationResult[];
  icerResults: ICERResult[];
}

export default function CEAVisualization({ results, icerResults }: CEAVisualizationProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  // Color mapping based on dominance
  const getDominanceColor = (dominance?: string) => {
    switch (dominance) {
      case 'dominant':
        return 'hsl(var(--success))';
      case 'dominated':
        return 'hsl(var(--destructive))';
      default:
        return 'hsl(var(--primary))';
    }
  };

  // Prepare scatter plot data
  const scatterData = results.map((result) => ({
    name: result.interventionName,
    cost: result.totalCost,
    outcome: result.totalOutcome,
    cer: result.cer || 0,
    dominance: result.dominance,
  }));

  // Prepare ICER plane data
  const icerPlaneData = icerResults.map((icer) => {
    const interventionA = results.find(r => r.interventionName === icer.interventionA);
    const interventionB = results.find(r => r.interventionName === icer.interventionB);
    
    return {
      name: `${icer.interventionB} vs ${icer.interventionA}`,
      incrementalCost: icer.incrementalCost,
      incrementalOutcome: icer.incrementalOutcome,
      icer: icer.icer || 0,
      baselineCost: interventionA?.totalCost || 0,
      baselineOutcome: interventionA?.totalOutcome || 0,
    };
  });

  const chartConfig = {
    cost: {
      label: t.totalCost,
      color: 'hsl(var(--primary))',
    },
    outcome: {
      label: t.totalOutcome,
      color: 'hsl(var(--chart-2))',
    },
  };

  return (
    <div className="space-y-6">
      {/* Cost vs Outcomes Scatter Plot */}
      <Card>
        <CardHeader>
          <CardTitle>{t.costVsOutcomes}</CardTitle>
          <CardDescription>{t.costVsOutcomesDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  type="number" 
                  dataKey="cost" 
                  name={t.totalCost}
                  label={{ value: t.totalCost, position: 'bottom', offset: 40 }}
                  stroke="hsl(var(--muted-foreground))"
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <YAxis 
                  type="number" 
                  dataKey="outcome" 
                  name={t.totalOutcome}
                  label={{ value: t.totalOutcome, angle: -90, position: 'left', offset: 40 }}
                  stroke="hsl(var(--muted-foreground))"
                />
                <ZAxis range={[100, 400]} />
                <ChartTooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-lg border bg-background p-3 shadow-md">
                        <div className="font-semibold mb-2">{data.name}</div>
                        <div className="text-sm space-y-1">
                          <div>
                            <span className="text-muted-foreground">{t.totalCost}: </span>
                            <span className="font-medium">
                              ${data.cost.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">{t.totalOutcome}: </span>
                            <span className="font-medium">{data.outcome.toFixed(2)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">{t.cer}: </span>
                            <span className="font-medium">
                              ${data.cer.toLocaleString()}
                            </span>
                          </div>
                          {data.dominance && data.dominance !== 'neutral' && (
                            <div className="mt-2 pt-2 border-t">
                              <span className={data.dominance === 'dominant' ? 'text-green-600' : 'text-red-600'}>
                                {data.dominance === 'dominant' ? t.dominant : t.dominated}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterData} fill="hsl(var(--primary))">
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getDominanceColor(entry.dominance)} />
                  ))}
                </Scatter>
                <Legend 
                  verticalAlign="top" 
                  height={36}
                  content={() => (
                    <div className="flex justify-center gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--success))' }} />
                        <span className="text-sm">{t.dominant}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--primary))' }} />
                        <span className="text-sm">{t.neutral}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--destructive))' }} />
                        <span className="text-sm">{t.dominated}</span>
                      </div>
                    </div>
                  )}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* ICER Cost-Effectiveness Plane */}
      {icerPlaneData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t.icerPlane}</CardTitle>
            <CardDescription>{t.icerPlaneDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    type="number" 
                    dataKey="incrementalOutcome" 
                    name={t.incrementalOutcome}
                    label={{ value: t.incrementalOutcome, position: 'bottom', offset: 40 }}
                    stroke="hsl(var(--muted-foreground))"
                    domain={['dataMin - 10', 'dataMax + 10']}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="incrementalCost" 
                    name={t.incrementalCost}
                    label={{ value: t.incrementalCost, angle: -90, position: 'left', offset: 40 }}
                    stroke="hsl(var(--muted-foreground))"
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    domain={['dataMin - 10000', 'dataMax + 10000']}
                  />
                  <ZAxis range={[100, 400]} />
                  <ReferenceLine x={0} stroke="hsl(var(--muted-foreground))" strokeWidth={2} />
                  <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeWidth={2} />
                  <ChartTooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-lg border bg-background p-3 shadow-md">
                          <div className="font-semibold mb-2">{data.name}</div>
                          <div className="text-sm space-y-1">
                            <div>
                              <span className="text-muted-foreground">{t.incrementalCost}: </span>
                              <span className="font-medium">
                                ${data.incrementalCost.toLocaleString()}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">{t.incrementalOutcome}: </span>
                              <span className="font-medium">{data.incrementalOutcome.toFixed(2)}</span>
                            </div>
                            {data.icer !== 0 && (
                              <div>
                                <span className="text-muted-foreground">{t.icer}: </span>
                                <span className="font-medium">
                                  ${data.icer.toLocaleString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={icerPlaneData} fill="hsl(var(--chart-3))">
                    {icerPlaneData.map((entry, index) => {
                      // Color based on quadrant
                      let color = 'hsl(var(--primary))';
                      if (entry.incrementalCost < 0 && entry.incrementalOutcome > 0) {
                        color = 'hsl(var(--success))'; // Dominant (SE quadrant)
                      } else if (entry.incrementalCost > 0 && entry.incrementalOutcome < 0) {
                        color = 'hsl(var(--destructive))'; // Dominated (NW quadrant)
                      } else if (entry.incrementalCost > 0 && entry.incrementalOutcome > 0) {
                        color = 'hsl(var(--warning))'; // Trade-off (NE quadrant)
                      }
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Scatter>
                  <Legend 
                    verticalAlign="top" 
                    height={36}
                    content={() => (
                      <div className="flex justify-center gap-4 mb-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--success))' }} />
                          <span className="text-sm">{t.dominantQuadrant}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--warning))' }} />
                          <span className="text-sm">{t.tradeoffQuadrant}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--destructive))' }} />
                          <span className="text-sm">{t.dominatedQuadrant}</span>
                        </div>
                      </div>
                    )}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {/* Dominance Analysis Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>{t.dominanceAnalysis}</CardTitle>
          <CardDescription>{t.dominanceAnalysisDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {results.map((result) => {
              const maxCost = Math.max(...results.map(r => r.totalCost));
              const maxOutcome = Math.max(...results.map(r => r.totalOutcome));
              const costPercent = (result.totalCost / maxCost) * 100;
              const outcomePercent = (result.totalOutcome / maxOutcome) * 100;

              return (
                <div key={result.interventionId} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{result.interventionName}</span>
                    {result.dominance && result.dominance !== 'neutral' && (
                      <span className={`text-sm px-2 py-1 rounded ${
                        result.dominance === 'dominant' 
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                          : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                      }`}>
                        {result.dominance === 'dominant' ? t.dominant : t.dominated}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground w-20">{t.cost}:</span>
                      <div className="flex-1 bg-muted rounded-full h-2">
                        <div 
                          className="h-2 rounded-full transition-all"
                          style={{ 
                            width: `${costPercent}%`,
                            backgroundColor: getDominanceColor(result.dominance)
                          }}
                        />
                      </div>
                      <span className="text-sm w-24 text-right">
                        ${result.totalCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground w-20">{t.outcome}:</span>
                      <div className="flex-1 bg-muted rounded-full h-2">
                        <div 
                          className="h-2 rounded-full transition-all"
                          style={{ 
                            width: `${outcomePercent}%`,
                            backgroundColor: getDominanceColor(result.dominance)
                          }}
                        />
                      </div>
                      <span className="text-sm w-24 text-right">
                        {result.totalOutcome.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
