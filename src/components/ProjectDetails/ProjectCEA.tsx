import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, TrendingUp, Activity } from 'lucide-react';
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
import { CEAReportGenerator } from './CEA/CEAReportGenerator';
import { calculateCER, calculateICER, performDominanceAnalysis, runSensitivityAnalysis, type InterventionWithData, type ParameterRange, type SensitivityResult } from '@/utils/ceaCalculations';
import type { CEAIntervention } from '@/types/cea';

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
  const [editingIntervention, setEditingIntervention] = useState<CEAIntervention | null>(null);
  const [selectedInterventionForSensitivity, setSelectedInterventionForSensitivity] = useState<{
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
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t.addIntervention}
        </Button>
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

          {!currentAnalysisResults && !sensitivityResults && analyses.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              {language === 'ar' 
                ? 'لم يتم إنشاء تحليلات بعد. أنشئ تحليلاً لمقارنة التدخلات.' 
                : 'No analyses created yet. Create an analysis to compare interventions.'}
            </div>
          )}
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
    </div>
  );
}
