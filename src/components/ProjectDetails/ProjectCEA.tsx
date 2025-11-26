import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, TrendingUp, Activity, Calendar, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useCEAInterventions } from '@/hooks/useCEAInterventions';
import { useCEAAnalyses } from '@/hooks/useCEAAnalyses';
import { supabase } from '@/integrations/supabase/client';
import InterventionForm from './CEA/InterventionForm';
import InterventionList from './CEA/InterventionList';
import CEADashboard from './CEA/CEADashboard';
import CEAAnalysisBuilder, { type AnalysisFormData } from './CEA/CEAAnalysisBuilder';
import CEAAnalysisResults from './CEA/CEAAnalysisResults';
import CEAVisualization from './CEA/CEAVisualization';
import SensitivityAnalysisBuilder from './CEA/SensitivityAnalysisBuilder';
import TornadoDiagram from './CEA/TornadoDiagram';
import MultiWaySensitivityBuilder, { type MultiWayAnalysisConfig } from './CEA/MultiWaySensitivityBuilder';
import MultiWaySensitivityResults from './CEA/MultiWaySensitivityResults';
import { CEAReportGenerator } from './CEA/CEAReportGenerator';
import SavedAnalysesViewer from './CEA/SavedAnalysesViewer';
import CEAQuickStartGuide from './CEA/CEAQuickStartGuide';
import { calculateCER, calculateICER, performDominanceAnalysis, runSensitivityAnalysis, type InterventionWithData, type ParameterRange, type SensitivityResult, type MultiWayResult, type ProbabilitySensitivityResult, type ScenarioDefinition } from '@/utils/ceaCalculations';
import type { CEAIntervention, CEAAnalysis } from '@/types/cea';

interface ProjectCEAProps {
  project: any;
}

export default function ProjectCEA({ project }: ProjectCEAProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const { interventions = [], isLoading, createIntervention, updateIntervention, deleteIntervention } = useCEAInterventions(project.id);
  const { analyses = [], createAnalysis } = useCEAAnalyses(project.id);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAnalysisBuilderOpen, setIsAnalysisBuilderOpen] = useState(false);
  const [isSensitivityBuilderOpen, setIsSensitivityBuilderOpen] = useState(false);
  const [isMultiWayBuilderOpen, setIsMultiWayBuilderOpen] = useState(false);
  const [isQuickStartGuideOpen, setIsQuickStartGuideOpen] = useState(false);
  const [editingIntervention, setEditingIntervention] = useState<CEAIntervention | null>(null);
  const [selectedInterventionForSensitivity, setSelectedInterventionForSensitivity] = useState<{
    intervention: CEAIntervention;
    costs: any[];
    outcomes: any[];
  } | null>(null);
  const [selectedInterventionForMultiWay, setSelectedInterventionForMultiWay] = useState<{
    intervention: CEAIntervention;
    costs: any[];
    outcomes: any[];
  } | null>(null);
  const [currentAnalysisResults, setCurrentAnalysisResults] = useState<{
    cerResults: any[];
    icerResults: any[];
  } | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<any | null>(null);
  const [sensitivityResults, setSensitivityResults] = useState<{
    baseCase: any;
    results: SensitivityResult[];
    mostInfluential?: SensitivityResult;
  } | null>(null);
  const [multiWayResults, setMultiWayResults] = useState<{
    analysisType: 'multi-way' | 'probability' | 'scenario';
    multiWayResults?: {
      param1Name: string;
      param2Name: string;
      results: MultiWayResult[];
    };
    probabilityResults?: ProbabilitySensitivityResult[];
    scenarioResults?: Array<{ scenario: ScenarioDefinition; result: any }>;
  } | null>(null);

  // Auto-show quick start guide for new users
  useEffect(() => {
    const guideDismissed = localStorage.getItem('cea_guide_dismissed');
    if (!guideDismissed && !isLoading && interventions.length === 0) {
      setIsQuickStartGuideOpen(true);
    }
  }, [isLoading, interventions.length]);

  const handleSubmit = async (data: any) => {
    if (editingIntervention) {
      await updateIntervention.mutateAsync({ id: editingIntervention.id, ...data });
    } else {
      await createIntervention.mutateAsync(data);
    }
    setIsFormOpen(false);
    setEditingIntervention(null);
  };

  const handleEdit = (intervention: CEAIntervention) => {
    setEditingIntervention(intervention);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا التدخل؟' : 'Are you sure you want to delete this intervention?')) {
      await deleteIntervention.mutateAsync(id);
    }
  };

  const handleRunAnalysis = async (analysisData: AnalysisFormData) => {
    // Fetch full intervention data with costs and outcomes
    const interventionsWithData: InterventionWithData[] = [];
    
    for (const interventionId of analysisData.intervention_ids) {
      const intervention = interventions.find(i => i.id === interventionId);
      if (!intervention) continue;
      
      // Fetch costs and outcomes for each intervention
      const { data: costs } = await supabase
        .from('cea_intervention_costs')
        .select('*')
        .eq('intervention_id', interventionId);
      
      const { data: outcomes } = await supabase
        .from('cea_intervention_outcomes')
        .select('*')
        .eq('intervention_id', interventionId);
      
      interventionsWithData.push({
        ...intervention,
        costs: (costs || []) as any,
        outcomes: (outcomes || []) as any,
      });
    }
    
    // Calculate CER for each intervention
    const cerResults = interventionsWithData.map(intervention =>
      calculateCER(intervention, analysisData.time_horizon, analysisData.discount_rate)
    );
    
    // Perform dominance analysis
    const resultsWithDominance = performDominanceAnalysis(cerResults);
    
    // Calculate ICER for pairs
    const icerResults = [];
    if (analysisData.analysis_type === 'comparative' || analysisData.analysis_type === 'incremental') {
      const sortedResults = [...resultsWithDominance].sort((a, b) => a.totalCost - b.totalCost);
      
      for (let i = 0; i < sortedResults.length - 1; i++) {
        icerResults.push(calculateICER(sortedResults[i], sortedResults[i + 1]));
      }
    }
    
    // Save analysis to database
    const savedAnalysis = await createAnalysis.mutateAsync({
      project_id: project.id,
      analysis_name: analysisData.analysis_name,
      analysis_type: analysisData.analysis_type,
      intervention_ids: analysisData.intervention_ids,
      time_horizon: analysisData.time_horizon,
      discount_rate: analysisData.discount_rate,
      perspective: analysisData.perspective,
      results: { cer: resultsWithDominance, icer: icerResults },
      sensitivity_analysis: {},
    });
    
    setSelectedAnalysis(savedAnalysis);
    setCurrentAnalysisResults({
      cerResults: resultsWithDominance,
      icerResults: icerResults,
    });
  };

  const handleOpenSensitivityAnalysis = async (intervention: CEAIntervention) => {
    // Fetch costs and outcomes for the selected intervention
    const { data: costs } = await supabase
      .from('cea_intervention_costs')
      .select('*')
      .eq('intervention_id', intervention.id);
    
    const { data: outcomes } = await supabase
      .from('cea_intervention_outcomes')
      .select('*')
      .eq('intervention_id', intervention.id);
    
    setSelectedInterventionForSensitivity({
      intervention,
      costs: costs || [],
      outcomes: outcomes || [],
    });
    setIsSensitivityBuilderOpen(true);
  };

  const handleRunSensitivityAnalysis = async (parameters: ParameterRange[]) => {
    if (!selectedInterventionForSensitivity) return;

    // Fetch full intervention data
    const { data: costs } = await supabase
      .from('cea_intervention_costs')
      .select('*')
      .eq('intervention_id', selectedInterventionForSensitivity.intervention.id);
    
    const { data: outcomes } = await supabase
      .from('cea_intervention_outcomes')
      .select('*')
      .eq('intervention_id', selectedInterventionForSensitivity.intervention.id);

    const interventionWithData: InterventionWithData = {
      ...selectedInterventionForSensitivity.intervention,
      costs: (costs || []) as any,
      outcomes: (outcomes || []) as any,
    };

    // Run sensitivity analysis
    const results = runSensitivityAnalysis(
      [interventionWithData],
      parameters,
      '1_year',
      0.03
    );

    // Calculate base case CER
    const baseCaseCER = calculateCER(interventionWithData, '1_year', 0.03);

    setSensitivityResults({
      baseCase: baseCaseCER,
      results,
      mostInfluential: results.length > 0 ? results[0] : undefined,
    });
  };

  const handleOpenMultiWayAnalysis = async (intervention: CEAIntervention) => {
    // Fetch costs and outcomes for the selected intervention
    const { data: costs } = await supabase
      .from('cea_intervention_costs')
      .select('*')
      .eq('intervention_id', intervention.id);
    
    const { data: outcomes } = await supabase
      .from('cea_intervention_outcomes')
      .select('*')
      .eq('intervention_id', intervention.id);
    
    setSelectedInterventionForMultiWay({
      intervention,
      costs: costs || [],
      outcomes: outcomes || [],
    });
    setIsMultiWayBuilderOpen(true);
  };

  const handleRunMultiWayAnalysis = async (config: MultiWayAnalysisConfig) => {
    try {
      if (!selectedInterventionForMultiWay) return;

      // Fetch full intervention data
      const { data: costs } = await supabase
        .from('cea_intervention_costs')
        .select('*')
        .eq('intervention_id', selectedInterventionForMultiWay.intervention.id);
      
      const { data: outcomes } = await supabase
        .from('cea_intervention_outcomes')
        .select('*')
        .eq('intervention_id', selectedInterventionForMultiWay.intervention.id);

      const interventionWithData: InterventionWithData = {
        ...selectedInterventionForMultiWay.intervention,
        costs: (costs || []) as any,
        outcomes: (outcomes || []) as any,
      };

      // Object to store analysis results for database persistence
      const analysisResults: any = {};

      // Run multi-way analysis based on type
    if (config.analysisType === 'multi-way' && config.parameters.length === 2) {
      // Generate parameter combinations
      const param1 = config.parameters[0];
      const param2 = config.parameters[1];
      const steps = 10;
      
      const results: MultiWayResult[] = [];
      
      for (let i = 0; i <= steps; i++) {
        const p1Value = param1.minValue + (i / steps) * (param1.maxValue - param1.minValue);
        
        for (let j = 0; j <= steps; j++) {
          const p2Value = param2.minValue + (j / steps) * (param2.maxValue - param2.minValue);
          
          // Apply parameter values and calculate CER
          const modifiedIntervention = { ...interventionWithData };
          
          if (param1.parameterType === 'cost') {
            modifiedIntervention.costs = costs!.map(c =>
              c.id === param1.parameterId ? { ...c, amount: p1Value } : c
            ) as any;
          } else {
            modifiedIntervention.outcomes = outcomes!.map(o =>
              o.id === param1.parameterId ? { ...o, target_value: p1Value, actual_value: p1Value } : o
            ) as any;
          }
          
          if (param2.parameterType === 'cost') {
            modifiedIntervention.costs = modifiedIntervention.costs.map(c =>
              c.id === param2.parameterId ? { ...c, amount: p2Value } : c
            ) as any;
          } else {
            modifiedIntervention.outcomes = modifiedIntervention.outcomes.map(o =>
              o.id === param2.parameterId ? { ...o, target_value: p2Value, actual_value: p2Value } : o
            ) as any;
          }
          
          const result = calculateCER(modifiedIntervention, '1_year', 0.03);
          
          results.push({
            parameterValues: {
              [param1.parameterId]: p1Value,
              [param2.parameterId]: p2Value,
            },
            cer: result.cer || 0,
            cost: result.totalCost,
            outcome: result.totalOutcome,
          });
        }
      }
      
      analysisResults.multiWayResults = {
        param1Name: param1.parameterName,
        param2Name: param2.parameterName,
        results,
      };
      
      setMultiWayResults({
        analysisType: 'multi-way',
        multiWayResults: {
          param1Name: param1.parameterName,
          param2Name: param2.parameterName,
          results,
        },
      });
    } else if (config.analysisType === 'probability' && config.iterations) {
      // Monte Carlo simulation
      const probabilityResults: ProbabilitySensitivityResult[] = [];
      
      for (const param of config.parameters) {
        const cerValues: number[] = [];
        const allResults: Array<{ cer: number; cost: number; outcome: number }> = [];
        
        for (let i = 0; i < config.iterations; i++) {
          // Generate random value based on distribution
          let randomValue: number;
          if (param.distribution?.type === 'normal') {
            // Simple Box-Muller transform for normal distribution
            const u1 = Math.random();
            const u2 = Math.random();
            const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
            randomValue = (param.distribution.mean || param.baseValue) + z0 * (param.distribution.stdDev || 1);
            randomValue = Math.max(param.minValue, Math.min(param.maxValue, randomValue));
          } else if (param.distribution?.type === 'triangular' && param.distribution.mode) {
            // Triangular distribution
            const u = Math.random();
            const fc = (param.distribution.mode - param.minValue) / (param.maxValue - param.minValue);
            if (u < fc) {
              randomValue = param.minValue + Math.sqrt(u * (param.maxValue - param.minValue) * (param.distribution.mode - param.minValue));
            } else {
              randomValue = param.maxValue - Math.sqrt((1 - u) * (param.maxValue - param.minValue) * (param.maxValue - param.distribution.mode));
            }
          } else {
            // Uniform distribution
            randomValue = param.minValue + Math.random() * (param.maxValue - param.minValue);
          }
          
          // Apply parameter value and calculate CER
          const modifiedIntervention = { ...interventionWithData };
          
          if (param.parameterType === 'cost') {
            modifiedIntervention.costs = costs!.map(c =>
              c.id === param.parameterId ? { ...c, amount: randomValue } : c
            ) as any;
          } else {
            modifiedIntervention.outcomes = outcomes!.map(o =>
              o.id === param.parameterId ? { ...o, target_value: randomValue, actual_value: randomValue } : o
            ) as any;
          }
          
          const result = calculateCER(modifiedIntervention, '1_year', 0.03);
          cerValues.push(result.cer || 0);
          allResults.push({
            cer: result.cer || 0,
            cost: result.totalCost,
            outcome: result.totalOutcome,
          });
        }
        
        // Calculate statistics
        const sortedCERs = [...cerValues].sort((a, b) => a - b);
        const mean = cerValues.reduce((a, b) => a + b, 0) / cerValues.length;
        const variance = cerValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / cerValues.length;
        const stdDev = Math.sqrt(variance);
        
        probabilityResults.push({
          parameterId: param.parameterId,
          parameterName: param.parameterName,
          distribution: param.distribution!,
          iterations: config.iterations,
          results: allResults,
          mean,
          median: sortedCERs[Math.floor(sortedCERs.length / 2)],
          stdDev,
          meanCER: mean,
          standardDeviation: stdDev,
          percentile5: sortedCERs[Math.floor(sortedCERs.length * 0.05)],
          percentile25: sortedCERs[Math.floor(sortedCERs.length * 0.25)],
          percentile50: sortedCERs[Math.floor(sortedCERs.length * 0.50)],
          percentile75: sortedCERs[Math.floor(sortedCERs.length * 0.75)],
          percentile95: sortedCERs[Math.floor(sortedCERs.length * 0.95)],
          cerDistribution: cerValues,
        });
      }
      
      analysisResults.probabilityResults = probabilityResults;
      
      setMultiWayResults({
        analysisType: 'probability',
        probabilityResults,
      });
    } else if (config.analysisType === 'scenario' && config.scenarios) {
      // Scenario analysis - run analysis for each predefined scenario
      const scenarioResults: Array<{ scenario: ScenarioDefinition; result: any }> = [];
      
      for (const scenario of config.scenarios) {
        // Apply scenario parameter values
        const modifiedIntervention = { ...interventionWithData };
        
        for (const paramValue of scenario.parameters) {
          const param = config.parameters.find(p => p.parameterId === paramValue.parameterId);
          if (!param) continue;
          
          if (param.parameterType === 'cost') {
            modifiedIntervention.costs = costs!.map(c =>
              c.id === paramValue.parameterId ? { ...c, amount: paramValue.value } : c
            ) as any;
          } else {
            modifiedIntervention.outcomes = outcomes!.map(o =>
              o.id === paramValue.parameterId 
                ? { ...o, target_value: paramValue.value, actual_value: paramValue.value } 
                : o
            ) as any;
          }
        }
        
        const result = calculateCER(modifiedIntervention, '1_year', 0.03);
        
        scenarioResults.push({
          scenario,
          result,
        });
      }
      
      analysisResults.scenarioResults = scenarioResults;
      
      setMultiWayResults({
        analysisType: 'scenario',
        scenarioResults,
      });
    }

    // Save analysis results to database
    await createAnalysis.mutateAsync({
      project_id: project.id,
      analysis_name: `${config.analysisType} Sensitivity - ${selectedInterventionForMultiWay.intervention.name}`,
      analysis_type: 'single',
      intervention_ids: [selectedInterventionForMultiWay.intervention.id],
      time_horizon: '1_year',
      discount_rate: 0.03,
      perspective: 'organizational',
      results: {},
      sensitivity_analysis: {
        type: config.analysisType,
        config,
        results: analysisResults,
        timestamp: new Date().toISOString(),
      },
    });

    setIsMultiWayBuilderOpen(false);
    toast.success(t.analysisSaved);
    } catch (error) {
      console.error('Multi-way analysis error:', error);
      toast.error(t.analysisError);
    }
  };

  const handleViewSavedAnalysis = (analysis: CEAAnalysis) => {
    const sensitivityData = analysis.sensitivity_analysis as any;
    
    if (sensitivityData?.analysisType) {
      setMultiWayResults({
        analysisType: sensitivityData.analysisType,
        multiWayResults: sensitivityData.multiWayResults,
        probabilityResults: sensitivityData.probabilityResults,
        scenarioResults: sensitivityData.scenarioResults,
      });
      toast.success(t.analysisLoaded);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">{t.cea}</h2>
          <p className="text-muted-foreground">
            {language === 'ar' 
              ? 'تحليل فعالية التكلفة للتدخلات المختلفة' 
              : 'Analyze and compare the cost-effectiveness of different interventions'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsQuickStartGuideOpen(true)}
          >
            <HelpCircle className="h-4 w-4 mr-2" />
            {language === 'ar' ? 'دليل البداية' : 'Quick Start'}
          </Button>
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t.addIntervention}
          </Button>
        </div>
      </div>

      <CEADashboard interventions={interventions} />

      <Tabs defaultValue="interventions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="interventions">{t.interventions}</TabsTrigger>
          <TabsTrigger value="analyses">{t.analyses}</TabsTrigger>
        </TabsList>

        <TabsContent value="interventions" className="space-y-4">
          <InterventionList
            interventions={interventions}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSensitivityAnalysis={handleOpenSensitivityAnalysis}
            onMultiWayAnalysis={handleOpenMultiWayAnalysis}
            projectId={project.id}
          />
        </TabsContent>

        <TabsContent value="analyses" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setIsAnalysisBuilderOpen(true)} disabled={interventions.length < 2}>
              <TrendingUp className="h-4 w-4 mr-2" />
              {t.createAnalysis}
            </Button>
          </div>

          {currentAnalysisResults && selectedAnalysis && (
            <>
              <CEAReportGenerator
                analysis={selectedAnalysis}
                results={currentAnalysisResults}
                interventions={interventions}
                sensitivityResults={sensitivityResults}
              />
              <CEAVisualization
                results={currentAnalysisResults.cerResults}
                icerResults={currentAnalysisResults.icerResults}
              />
              <CEAAnalysisResults
                results={currentAnalysisResults.cerResults}
                icerResults={currentAnalysisResults.icerResults}
              />
            </>
          )}

          {sensitivityResults && (
            <TornadoDiagram results={sensitivityResults.results} />
          )}

          {multiWayResults && (
            <MultiWaySensitivityResults
              analysisType={multiWayResults.analysisType}
              multiWayResults={multiWayResults.multiWayResults}
              probabilityResults={multiWayResults.probabilityResults}
              scenarioResults={multiWayResults.scenarioResults}
            />
          )}

          {!currentAnalysisResults && !sensitivityResults && !multiWayResults && analyses.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              {language === 'ar' 
                ? 'لم يتم إنشاء تحليلات بعد. أنشئ تحليلاً لمقارنة التدخلات.' 
                : 'No analyses created yet. Create an analysis to compare interventions.'}
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved" className="space-y-4">
          <SavedAnalysesViewer
            analyses={analyses}
            onViewAnalysis={handleViewSavedAnalysis}
          />
        </TabsContent>
      </Tabs>

      <InterventionForm
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingIntervention(null);
        }}
        intervention={editingIntervention}
        projectId={project.id}
        onSubmit={handleSubmit}
      />

      <CEAAnalysisBuilder
        open={isAnalysisBuilderOpen}
        onOpenChange={setIsAnalysisBuilderOpen}
        interventions={interventions}
        onSubmit={handleRunAnalysis}
      />

      {selectedInterventionForSensitivity && (
        <SensitivityAnalysisBuilder
          open={isSensitivityBuilderOpen}
          onOpenChange={setIsSensitivityBuilderOpen}
          intervention={selectedInterventionForSensitivity.intervention}
          costs={selectedInterventionForSensitivity.costs}
          outcomes={selectedInterventionForSensitivity.outcomes}
          onSubmit={handleRunSensitivityAnalysis}
        />
      )}

      {selectedInterventionForMultiWay && (
        <MultiWaySensitivityBuilder
          open={isMultiWayBuilderOpen}
          onOpenChange={setIsMultiWayBuilderOpen}
          intervention={selectedInterventionForMultiWay.intervention}
          costs={selectedInterventionForMultiWay.costs}
          outcomes={selectedInterventionForMultiWay.outcomes}
          onSubmit={handleRunMultiWayAnalysis}
        />
      )}

      <CEAQuickStartGuide
        open={isQuickStartGuideOpen}
        onOpenChange={setIsQuickStartGuideOpen}
        onCreateIntervention={() => {
          setIsQuickStartGuideOpen(false);
          setIsFormOpen(true);
        }}
      />
    </div>
  );
}
