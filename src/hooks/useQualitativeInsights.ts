import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invokeFn } from '@/lib/api';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { QualitativeInsight, AIAnalysisResult } from '@/types/qualitative';

export function useQualitativeInsights(surveyId: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: insights = [], isLoading } = useQuery({
    queryKey: ['qualitative-insights', surveyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_qualitative_insights')
        .select('*')
        .eq('survey_id', surveyId)
        .order('generated_at', { ascending: false });

      if (error) throw error;
      return data as QualitativeInsight[];
    },
    enabled: !!surveyId,
  });

  const analyzeWithAI = useMutation({
    mutationFn: async ({ 
      analysisType, 
      textResponses,
      questionId 
    }: { 
      analysisType: 'themes' | 'sentiment' | 'summary' | 'key_phrases' | 'all';
      textResponses: string[];
      questionId?: string;
    }) => {
      const response = await supabase.functions.invoke('analyze-qualitative', {
        body: {
          surveyId,
          questionId,
          analysisType,
          textResponses,
        },
      });

      if (response.error) throw response.error;
      return response.data as AIAnalysisResult;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['qualitative-insights', surveyId] });
      toast({ title: 'Analysis completed successfully' });
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to analyze responses';
      if (message.includes('Rate limit') || message.includes('429')) {
        toast({ 
          title: 'Rate limit exceeded', 
          description: 'Please try again in a few moments.', 
          variant: 'destructive' 
        });
      } else if (message.includes('Payment') || message.includes('402')) {
        toast({ 
          title: 'Credits required', 
          description: 'Please add credits to continue using AI analysis.', 
          variant: 'destructive' 
        });
      } else {
        toast({ title: 'Analysis failed', description: message, variant: 'destructive' });
      }
    },
  });

  const saveInsight = useMutation({
    mutationFn: async (insight: Omit<QualitativeInsight, 'id' | 'generated_at'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from('survey_qualitative_insights')
        .insert({
          ...insight,
          generated_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qualitative-insights', surveyId] });
    },
  });

  const deleteInsight = useMutation({
    mutationFn: async (insightId: string) => {
      const { error } = await supabase
        .from('survey_qualitative_insights')
        .delete()
        .eq('id', insightId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qualitative-insights', surveyId] });
      toast({ title: 'Insight deleted' });
    },
  });

  // Get insights by type
  const getInsightsByType = (type: QualitativeInsight['insight_type']) => {
    return insights.filter(i => i.insight_type === type);
  };

  return {
    insights,
    isLoading,
    analyzeWithAI,
    saveInsight,
    deleteInsight,
    getInsightsByType,
    isAnalyzing: analyzeWithAI.isPending,
  };
}
