import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface SurveyQuestion {
  id: string;
  survey_id: string;
  question_text: string;
  question_type: 'text' | 'multiple_choice' | 'rating' | 'boolean' | 'date' | 'number';
  options: any[];
  is_required: boolean;
  order_index: number;
  created_at: string;
}

export const useSurveyQuestions = (surveyId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: questions, isLoading, error } = useQuery({
    queryKey: ['survey-questions', surveyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_questions')
        .select('*')
        .eq('survey_id', surveyId)
        .order('order_index');

      if (error) throw error;
      return data as SurveyQuestion[];
    },
    enabled: !!user && !!surveyId,
  });

  const createQuestion = useMutation({
    mutationFn: async (question: Omit<SurveyQuestion, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('survey_questions')
        .insert([question])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey-questions', surveyId] });
    },
  });

  const updateQuestion = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<SurveyQuestion> & { id: string }) => {
      const { data, error } = await supabase
        .from('survey_questions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey-questions', surveyId] });
    },
  });

  const deleteQuestion = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('survey_questions')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey-questions', surveyId] });
    },
  });

  return {
    questions,
    isLoading,
    error,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  };
};