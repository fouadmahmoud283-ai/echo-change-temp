import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Download, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ZAxis,
  Cell,
  BarChart,
  Bar,
  Line,
  ComposedChart,
  Area,
} from 'recharts';
import type { MultiWayResult, ProbabilitySensitivityResult, ScenarioDefinition } from '@/utils/ceaCalculations';
import type { CEACalculationResult } from '@/utils/ceaCalculations';

interface MultiWaySensitivityResultsProps {
  analysisType: 'multi-way' | 'probability' | 'scenario';
  multiWayResults?: {
    param1Name: string;
    param2Name: string;
    results: MultiWayResult[];
  };
  probabilityResults?: ProbabilitySensitivityResult[];
  scenarioResults?: Array<{ scenario: ScenarioDefinition; result: CEACalculationResult }>;
}

export default function MultiWaySensitivityResults({
  analysisType,
  multiWayResults,
  probabilityResults,
  scenarioResults,
}: MultiWaySensitivityResultsProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  // Export functions
  const exportToCSV = () => {
    let csvContent = '';
    
    if (analysisType === 'multi-way' && multiWayResults) {
      const { param1Name, param2Name, results } = multiWayResults;
      csvContent = `${param1Name},${param2Name},CER,Total Cost,Total Outcome\n`;
      results.forEach(r => {
        const paramIds = Object.keys(r.parameterValues);
        csvContent += `${r.parameterValues[paramIds[0]]},${r.parameterValues[paramIds[1]]},${r.cer},${r.cost},${r.outcome}\n`;
      });
    } else if (analysisType === 'probability' && probabilityResults) {
      csvContent = 'Parameter,Min CER,Max CER,Mean CER,Median CER,Std Dev,5th Percentile,25th Percentile,50th Percentile,75th Percentile,95th Percentile\n';
      probabilityResults.forEach(pr => {
        csvContent += `${pr.parameterName},${Math.min(...pr.cerDistribution)},${Math.max(...pr.cerDistribution)},${pr.mean},${pr.median},${pr.stdDev},${pr.percentile5},${pr.percentile25 || pr.percentile5},${pr.percentile50 || pr.median},${pr.percentile75 || pr.percentile95},${pr.percentile95}\n`;
      });
    } else if (analysisType === 'scenario' && scenarioResults) {
      csvContent = 'Scenario Name,CER,Total Cost,Total Outcome,Parameters\n';
      scenarioResults.forEach(sr => {
        const paramsStr = sr.scenario.parameters
          .map(p => `${p.parameterId}=${p.value}`)
          .join('; ');
        csvContent += `"${sr.scenario.name}",${sr.result.cer},${sr.result.totalCost},${sr.result.totalOutcome},"${paramsStr}"\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${analysisType}_sensitivity_analysis.csv`;
    link.click();
  };

  const exportToExcel = () => {
    let worksheetData: any[] = [];
    
    if (analysisType === 'multi-way' && multiWayResults) {
      const { param1Name, param2Name, results } = multiWayResults;
      worksheetData = [
        [param1Name, param2Name, 'CER', 'Total Cost', 'Total Outcome'],
        ...results.map(r => {
          const paramIds = Object.keys(r.parameterValues);
          return [
            r.parameterValues[paramIds[0]],
            r.parameterValues[paramIds[1]],
            r.cer,
            r.cost,
            r.outcome
          ];
        })
      ];
    } else if (analysisType === 'probability' && probabilityResults) {
      worksheetData = [
        ['Parameter', 'Min CER', 'Max CER', 'Mean CER', 'Median CER', 'Std Dev', '5th %ile', '25th %ile', '50th %ile', '75th %ile', '95th %ile'],
        ...probabilityResults.map(pr => {
          return [
            pr.parameterName,
            Math.min(...pr.cerDistribution),
            Math.max(...pr.cerDistribution),
            pr.mean,
            pr.median,
            pr.stdDev,
            pr.percentile5,
            pr.percentile25 || pr.percentile5,
            pr.percentile50 || pr.median,
            pr.percentile75 || pr.percentile95,
            pr.percentile95
          ];
        })
      ];
    } else if (analysisType === 'scenario' && scenarioResults) {
      worksheetData = [
        ['Scenario Name', 'CER', 'Total Cost', 'Total Outcome', 'Parameters'],
        ...scenarioResults.map(sr => {
          const paramsStr = sr.scenario.parameters
            .map(p => `${p.parameterId}=${p.value}`)
            .join('; ');
          return [
            sr.scenario.name,
            sr.result.cer,
            sr.result.totalCost,
            sr.result.totalOutcome,
            paramsStr
          ];
        })
      ];
    }

    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sensitivity Analysis');
    XLSX.writeFile(wb, `${analysisType}_sensitivity_analysis.xlsx`);
  };

  const getColorForCER = (cer: number, min: number, max: number) => {
    const normalized = (cer - min) / (max - min);
    if (normalized < 0.33) return '#22c55e'; // Green - low CER is good
    if (normalized < 0.67) return '#eab308'; // Yellow
    return '#ef4444'; // Red - high CER is bad
  };

  const renderMultiWayAnalysis = () => {
    if (!multiWayResults) return null;

    const { param1Name, param2Name, results } = multiWayResults;
    const minCER = Math.min(...results.map(r => r.cer));
    const maxCER = Math.max(...results.map(r => r.cer));

    // Get unique parameter values for grid
    const param1Values = [...new Set(results.map(r => Object.values(r.parameterValues)[0]))].sort((a, b) => a - b);
    const param2Values = [...new Set(results.map(r => Object.values(r.parameterValues)[1]))].sort((a, b) => a - b);

    // Prepare data for 3D scatter plot
    const scatterData = results.map(r => {
      const paramIds = Object.keys(r.parameterValues);
      return {
        x: r.parameterValues[paramIds[0]],
        y: r.parameterValues[paramIds[1]],
        z: r.cer,
        cer: r.cer,
      };
    });

    // Prepare heatmap data
    const heatmapData = param1Values.map((p1Val) => {
      const row: any = { param1: p1Val };
      param2Values.forEach((p2Val) => {
        const result = results.find(r => {
          const paramIds = Object.keys(r.parameterValues);
          return Math.abs(r.parameterValues[paramIds[0]] - p1Val) < 0.01 &&
                 Math.abs(r.parameterValues[paramIds[1]] - p2Val) < 0.01;
        });
        row[`param2_${p2Val}`] = result?.cer || 0;
      });
      return row;
    });

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.multiWayScatter}</CardTitle>
            <CardDescription>
              {t.multiWayScatterDescription}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  type="number" 
                  dataKey="x" 
                  name={param1Name}
                  label={{ value: param1Name, position: 'insideBottom', offset: -10 }}
                />
                <YAxis 
                  type="number" 
                  dataKey="y" 
                  name={param2Name}
                  label={{ value: param2Name, angle: -90, position: 'insideLeft' }}
                />
                <ZAxis type="number" dataKey="z" range={[50, 400]} name="CER" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-background border rounded-lg p-3 shadow-lg">
                          <p className="font-medium">{t.costEffectivenessRatio}</p>
                          <p className="text-sm">{param1Name}: {data.x.toFixed(2)}</p>
                          <p className="text-sm">{param2Name}: {data.y.toFixed(2)}</p>
                          <p className="text-sm font-bold">CER: {data.cer.toFixed(2)}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Scatter name="CER" data={scatterData} fill="#8884d8">
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getColorForCER(entry.cer, minCER, maxCER)} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.sensitivitySurface}</CardTitle>
            <CardDescription>
              {t.sensitivitySurfaceDescription}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm font-medium">{t.bestCase}</p>
                <p className="text-2xl font-bold text-green-600">
                  {minCER.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">{t.worstCase}</p>
                <p className="text-2xl font-bold text-red-600">
                  {maxCER.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderProbabilityAnalysis = () => {
    if (!probabilityResults) return null;

    return (
      <div className="space-y-6">
        {probabilityResults.map((result) => {
          // Prepare histogram data
          const bins = 20;
          const histogram = Array.from({ length: bins }, () => 0);
          const minCER = Math.min(...result.cerDistribution);
          const maxCER = Math.max(...result.cerDistribution);
          const binSize = (maxCER - minCER) / bins;

          result.cerDistribution.forEach(cer => {
            const binIndex = Math.min(Math.floor((cer - minCER) / binSize), bins - 1);
            histogram[binIndex]++;
          });

          const histogramData = histogram.map((count, index) => ({
            range: `${(minCER + index * binSize).toFixed(0)}-${(minCER + (index + 1) * binSize).toFixed(0)}`,
            rangeStart: minCER + index * binSize,
            count,
            frequency: count / result.cerDistribution.length,
          }));

          return (
            <Card key={result.parameterId}>
              <CardHeader>
                <CardTitle>{result.parameterName}</CardTitle>
                <CardDescription>
                  {t.distributionType}: {result.distribution.type}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Statistics */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t.meanCER}</p>
                    <p className="text-xl font-bold">{result.meanCER.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.medianCER}</p>
                    <p className="text-xl font-bold">{result.percentile50.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.standardDeviation}</p>
                    <p className="text-xl font-bold">{result.standardDeviation.toFixed(2)}</p>
                  </div>
                </div>

                {/* Histogram */}
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={histogramData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="range" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis label={{ value: t.frequency, angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Bar dataKey="frequency" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>

                {/* Percentiles */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">{t.confidenceIntervals}</p>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    <div className="p-2 bg-muted rounded">
                      <p className="text-xs text-muted-foreground">5%</p>
                      <p className="font-medium">{result.percentile5.toFixed(2)}</p>
                    </div>
                    <div className="p-2 bg-muted rounded">
                      <p className="text-xs text-muted-foreground">25%</p>
                      <p className="font-medium">{result.percentile25.toFixed(2)}</p>
                    </div>
                    <div className="p-2 bg-primary/10 rounded">
                      <p className="text-xs text-muted-foreground">50%</p>
                      <p className="font-medium">{result.percentile50.toFixed(2)}</p>
                    </div>
                    <div className="p-2 bg-muted rounded">
                      <p className="text-xs text-muted-foreground">75%</p>
                      <p className="font-medium">{result.percentile75.toFixed(2)}</p>
                    </div>
                    <div className="p-2 bg-muted rounded">
                      <p className="text-xs text-muted-foreground">95%</p>
                      <p className="font-medium">{result.percentile95.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderScenarioAnalysis = () => {
    if (!scenarioResults) return null;

    const chartData = scenarioResults.map(({ scenario, result }) => ({
      name: scenario.name,
      cer: result.cer || 0,
      cost: result.totalCost,
      outcome: result.totalOutcome,
    }));

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.scenarioComparison}</CardTitle>
            <CardDescription>
              {t.scenarioComparisonDescription}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" label={{ value: 'CER', angle: -90, position: 'insideLeft' }} />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  label={{ value: t.totalCost, angle: 90, position: 'insideRight' }}
                />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="cer" fill="hsl(var(--primary))" name={t.costEffectivenessRatio} />
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="cost" 
                  stroke="hsl(var(--destructive))" 
                  strokeWidth={2}
                  name={t.totalCost}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {scenarioResults.map(({ scenario, result }) => (
            <Card key={scenario.name}>
              <CardHeader>
                <CardTitle className="text-lg">{scenario.name}</CardTitle>
                <CardDescription>{scenario.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">{t.costEffectivenessRatio}</p>
                  <p className="text-2xl font-bold">
                    {result.cer ? result.cer.toFixed(2) : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.totalCost}</p>
                  <p className="text-lg">{result.totalCost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.totalOutcome}</p>
                  <p className="text-lg">{result.totalOutcome.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t.exportResults}</CardTitle>
              <CardDescription>{t.exportResultsDescription}</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={exportToCSV} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                {t.exportCSV}
              </Button>
              <Button onClick={exportToExcel} variant="outline" size="sm">
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                {t.exportExcel}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      {analysisType === 'multi-way' && renderMultiWayAnalysis()}
      {analysisType === 'probability' && renderProbabilityAnalysis()}
      {analysisType === 'scenario' && renderScenarioAnalysis()}
    </div>
  );
}
