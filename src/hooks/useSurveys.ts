import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Survey {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: 'draft' | 'published' | 'closed';
  created_by?: string;
  created_at: string;
  updated_at: string;
  questions?: SurveyQuestion[];
}

export interface SurveyQuestion {
  id: string;
  survey_id: string;
  question_text: string;
  question_type: 'text' | 'numeric' | 'percentage' | 'date' | 'multiple_choice' | 'checkbox' | 'likert_scale' | 'yes_no';
  options?: any[];
  is_required: boolean;
  order_index: number;
}

export interface SurveyResponse {
  id: string;
  survey_id: string;
  submitted_by?: string;
  submitted_at: string;
  survey_answers?: SurveyAnswer[];
}

export interface SurveyAnswer {
  id: string;
  response_id: string;
  question_id: string;
  answer_value: any;
}

export interface CreateSurveyData {
  title: string;
  description?: string;
  project_id: string;
}

export interface CreateQuestionData {
  question_text: string;
  question_type: SurveyQuestion['question_type'];
  options?: any[];
  is_required: boolean;
  order_index: number;
}

export function useSurveys(projectId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch surveys for a project
  const { data: surveys = [], isLoading, error } = useQuery({
    queryKey: ['surveys', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('surveys')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data?.map(survey => ({
        ...survey,
        questions: undefined // We'll fetch questions separately when needed
      })) as Survey[];
    },
    enabled: !!user && !!projectId
  });

  // Create survey mutation
  const createSurvey = useMutation({
    mutationFn: async (surveyData: CreateSurveyData) => {
      const { data, error } = await supabase
        .from('surveys')
        .insert({
          ...surveyData,
          created_by: user?.id,
          questions: []
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surveys', projectId] });
      toast({
        title: "Survey created",
        description: "The survey has been created successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error creating survey",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Update survey mutation
  const updateSurvey = useMutation({
    mutationFn: async ({ surveyId, updates }: { surveyId: string; updates: Partial<Omit<Survey, 'questions'>> }) => {
      const { data, error } = await supabase
        .from('surveys')
        .update(updates)
        .eq('id', surveyId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surveys', projectId] });
      queryClient.invalidateQueries({ queryKey: ['survey'] });
      toast({
        title: "Survey updated",
        description: "The survey has been updated successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating survey",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Delete survey mutation
  const deleteSurvey = useMutation({
    mutationFn: async (surveyId: string) => {
      const { error } = await supabase
        .from('surveys')
        .delete()
        .eq('id', surveyId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surveys', projectId] });
      toast({
        title: "Survey deleted",
        description: "The survey has been deleted successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting survey",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    surveys,
    isLoading,
    error,
    createSurvey,
    updateSurvey,
    deleteSurvey
  };
}

export function useSurvey(surveyId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch single survey with questions
  const { data: survey, isLoading, error } = useQuery({
    queryKey: ['survey', surveyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('surveys')
        .select(`
          *,
          survey_questions (*)
        `)
        .eq('id', surveyId)
        .single();

      if (error) throw error;
      
      // Sort questions by order_index
      if (data.survey_questions) {
        data.survey_questions.sort((a: any, b: any) => a.order_index - b.order_index);
      }
      
      return { ...data, questions: data.survey_questions } as Survey & { questions: SurveyQuestion[] };
    },
    enabled: !!user && !!surveyId
  });

  // Add question mutation
  const addQuestion = useMutation({
    mutationFn: async (questionData: CreateQuestionData) => {
      const { data, error } = await supabase
        .from('survey_questions')
        .insert({
          ...questionData,
          survey_id: surveyId
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey', surveyId] });
      toast({
        title: "Question added",
        description: "The question has been added to the survey."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error adding question",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Update question mutation
  const updateQuestion = useMutation({
    mutationFn: async ({ questionId, updates }: { questionId: string; updates: Partial<SurveyQuestion> }) => {
      const { data, error } = await supabase
        .from('survey_questions')
        .update(updates)
        .eq('id', questionId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey', surveyId] });
      toast({
        title: "Question updated",
        description: "The question has been updated successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating question",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Delete question mutation
  const deleteQuestion = useMutation({
    mutationFn: async (questionId: string) => {
      const { error } = await supabase
        .from('survey_questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey', surveyId] });
      toast({
        title: "Question deleted",
        description: "The question has been removed from the survey."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting question",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    survey,
    isLoading,
    error,
    addQuestion,
    updateQuestion,
    deleteQuestion
  };
}

export function useSurveyResponses(surveyId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch survey responses with answers
  const { data: responses = [], isLoading, error } = useQuery({
    queryKey: ['surveyResponses', surveyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_responses')
        .select(`
          *,
          survey_answers (
            *,
            survey_questions (question_text, question_type)
          )
        `)
        .eq('survey_id', surveyId)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      return data as SurveyResponse[];
    },
    enabled: !!user && !!surveyId
  });

  // Submit survey response
  const submitResponse = useMutation({
    mutationFn: async (answers: Record<string, any>) => {
      // Create response record
      const { data: response, error: responseError } = await supabase
        .from('survey_responses')
        .insert({
          survey_id: surveyId,
          submitted_by: user?.id
        })
        .select()
        .single();

      if (responseError) throw responseError;

      // Create answer records
      const answerInserts = Object.entries(answers).map(([questionId, answerValue]) => ({
        response_id: response.id,
        question_id: questionId,
        answer_value: answerValue
      }));

      const { error: answersError } = await supabase
        .from('survey_answers')
        .insert(answerInserts);

      if (answersError) throw answersError;

      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surveyResponses', surveyId] });
      toast({
        title: "Response submitted",
        description: "Your survey response has been submitted successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error submitting response",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    responses,
    isLoading,
    error,
    submitResponse
  };
}