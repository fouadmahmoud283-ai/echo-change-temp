import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface SurveyTemplateQuestion {
  id: string;
  template_id: string;
  question_text: string;
  question_text_ar?: string;
  question_type: string;
  options: string[];
  options_ar: string[];
  is_required: boolean;
  hint?: string;
  hint_ar?: string;
  validation_rules: Record<string, any>;
  metadata: Record<string, any>;
  order_index: number;
  created_at: string;
}

export interface SurveyTemplate {
  id: string;
  name: string;
  name_ar?: string;
  description?: string;
  description_ar?: string;
  category: 'health' | 'demographics' | 'satisfaction' | 'impact' | 'registration';
  tags: string[];
  source?: string;
  estimated_time: number;
  icon: string;
  is_system: boolean;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  questions?: SurveyTemplateQuestion[];
}

export type SurveyTemplateInput = Omit<SurveyTemplate, 'id' | 'created_at' | 'updated_at' | 'questions'> & {
  questions?: Omit<SurveyTemplateQuestion, 'id' | 'template_id' | 'created_at'>[];
};

export const useSystemSurveyTemplates = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: templates, isLoading, error } = useQuery({
    queryKey: ['systemSurveyTemplates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as SurveyTemplate[];
    },
    enabled: !!user,
  });

  const fetchTemplateWithQuestions = async (templateId: string): Promise<SurveyTemplate | null> => {
    const { data: template, error: templateError } = await supabase
      .from('survey_templates')
      .select('*')
      .eq('id', templateId)
      .single();

    if (templateError) throw templateError;

    const { data: questions, error: questionsError } = await supabase
      .from('survey_template_questions')
      .select('*')
      .eq('template_id', templateId)
      .order('order_index');

    if (questionsError) throw questionsError;

    return {
      ...template,
      questions: questions as SurveyTemplateQuestion[],
    } as SurveyTemplate;
  };

  const createTemplate = useMutation({
    mutationFn: async (input: SurveyTemplateInput) => {
      const { questions, ...templateData } = input;
      
      const { data: template, error: templateError } = await supabase
        .from('survey_templates')
        .insert([{ ...templateData, created_by: user?.id }])
        .select()
        .single();

      if (templateError) throw templateError;

      if (questions && questions.length > 0) {
        const questionsWithTemplateId = questions.map((q, index) => ({
          ...q,
          template_id: template.id,
          order_index: index,
        }));

        const { error: questionsError } = await supabase
          .from('survey_template_questions')
          .insert(questionsWithTemplateId);

        if (questionsError) throw questionsError;
      }

      return template;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSurveyTemplates'] });
      toast.success('Survey template created successfully');
    },
    onError: (error) => {
      console.error('Error creating template:', error);
      toast.error('Failed to create survey template');
    },
  });

  const updateTemplate = useMutation({
    mutationFn: async ({ id, ...input }: SurveyTemplateInput & { id: string }) => {
      const { questions, ...templateData } = input;

      const { data: template, error: templateError } = await supabase
        .from('survey_templates')
        .update(templateData)
        .eq('id', id)
        .select()
        .single();

      if (templateError) throw templateError;

      if (questions) {
        // Delete existing questions
        await supabase
          .from('survey_template_questions')
          .delete()
          .eq('template_id', id);

        // Insert new questions
        if (questions.length > 0) {
          const questionsWithTemplateId = questions.map((q, index) => ({
            ...q,
            template_id: id,
            order_index: index,
          }));

          const { error: questionsError } = await supabase
            .from('survey_template_questions')
            .insert(questionsWithTemplateId);

          if (questionsError) throw questionsError;
        }
      }

      return template;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSurveyTemplates'] });
      toast.success('Survey template updated successfully');
    },
    onError: (error) => {
      console.error('Error updating template:', error);
      toast.error('Failed to update survey template');
    },
  });

  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('survey_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSurveyTemplates'] });
      toast.success('Survey template deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete survey template');
    },
  });

  const toggleTemplateActive = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('survey_templates')
        .update({ is_active })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSurveyTemplates'] });
      toast.success('Template status updated');
    },
    onError: (error) => {
      console.error('Error toggling template:', error);
      toast.error('Failed to update template status');
    },
  });

  return {
    templates: templates || [],
    isLoading,
    error,
    fetchTemplateWithQuestions,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    toggleTemplateActive,
  };
};
