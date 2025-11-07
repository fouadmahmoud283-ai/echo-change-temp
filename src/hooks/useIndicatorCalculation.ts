import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export const useIndicatorCalculation = (indicatorId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Query to get all questions linked to this indicator
  const {
    data: linkedQuestions = [],
    isLoading: isLoadingLinks,
  } = useQuery({
    queryKey: ['indicator-question-links', indicatorId],
    queryFn: async () => {
      if (!indicatorId) return [];
      
      const { data, error } = await supabase
        .from('indicator_question_links')
        .select(`
          id,
          question_id,
          created_at,
          survey_questions (
            id,
            question_text,
            question_type,
            survey_id,
            surveys (
              id,
              title
            )
          )
        `)
        .eq('indicator_id', indicatorId);

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!indicatorId,
  });

  // Mutation to link an indicator to a question
  const linkIndicatorToQuestion = useMutation({
    mutationFn: async ({ questionId }: { questionId: string }) => {
      if (!indicatorId) throw new Error('Indicator ID is required');

      const { data, error } = await supabase
        .from('indicator_question_links')
        .insert({
          indicator_id: indicatorId,
          question_id: questionId,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicator-question-links', indicatorId] });
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
      toast({
        title: "Success",
        description: "Indicator linked to question successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to link indicator to question",
        variant: "destructive",
      });
    },
  });

  // Mutation to unlink an indicator from a question
  const unlinkIndicatorFromQuestion = useMutation({
    mutationFn: async ({ linkId }: { linkId: string }) => {
      const { error } = await supabase
        .from('indicator_question_links')
        .delete()
        .eq('id', linkId);

      if (error) throw error;
      return linkId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicator-question-links', indicatorId] });
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
      toast({
        title: "Success",
        description: "Indicator unlinked from question successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to unlink indicator from question",
        variant: "destructive",
      });
    },
  });

  // Mutation to manually trigger calculation
  const triggerCalculation = useMutation({
    mutationFn: async () => {
      if (!indicatorId) throw new Error('Indicator ID is required');

      const { error } = await supabase.rpc('calculate_indicator_from_surveys', {
        p_indicator_id: indicatorId,
      });

      if (error) throw error;
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
      queryClient.invalidateQueries({ queryKey: ['indicator-question-links', indicatorId] });
      toast({
        title: "Success",
        description: "Indicator calculation completed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to calculate indicator",
        variant: "destructive",
      });
    },
  });

  // Query to get calculation history
  const {
    data: calculationHistory = [],
    isLoading: isLoadingHistory,
  } = useQuery({
    queryKey: ['indicator-calculation-history', indicatorId],
    queryFn: async () => {
      if (!indicatorId) return [];
      
      const { data, error } = await supabase
        .from('indicator_calculation_history')
        .select('*')
        .eq('indicator_id', indicatorId)
        .order('calculated_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!indicatorId,
  });

  return {
    linkedQuestions,
    isLoadingLinks,
    linkIndicatorToQuestion,
    unlinkIndicatorFromQuestion,
    triggerCalculation,
    calculationHistory,
    isLoadingHistory,
  };
};
