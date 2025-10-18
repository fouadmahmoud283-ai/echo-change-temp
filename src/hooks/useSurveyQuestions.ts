import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { SurveyQuestion } from '@/types/survey';

export type { SurveyQuestion };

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
      // Convert complex types to JSON for database
      const dbQuestion = {
        ...question,
        conditional_logic: question.conditional_logic ? JSON.parse(JSON.stringify(question.conditional_logic)) : undefined,
        validation_rules: question.validation_rules ? JSON.parse(JSON.stringify(question.validation_rules)) : undefined,
        metadata: question.metadata ? JSON.parse(JSON.stringify(question.metadata)) : undefined
      };
      
      const { data, error } = await supabase
        .from('survey_questions')
        .insert([dbQuestion])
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
      // Convert complex types to JSON for database
      const dbUpdates = {
        ...updates,
        conditional_logic: updates.conditional_logic ? JSON.parse(JSON.stringify(updates.conditional_logic)) : undefined,
        validation_rules: updates.validation_rules ? JSON.parse(JSON.stringify(updates.validation_rules)) : undefined,
        metadata: updates.metadata ? JSON.parse(JSON.stringify(updates.metadata)) : undefined
      };
      
      const { data, error } = await supabase
        .from('survey_questions')
        .update(dbUpdates)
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