import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { SurveyTheme } from '@/types/qualitative';

export function useSurveyThemes(surveyId: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: themes = [], isLoading } = useQuery({
    queryKey: ['survey-themes', surveyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_themes')
        .select('*')
        .eq('survey_id', surveyId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as SurveyTheme[];
    },
    enabled: !!surveyId,
  });

  // Build hierarchical structure
  const hierarchicalThemes = themes.filter(t => !t.parent_id).map(parent => ({
    ...parent,
    children: themes.filter(t => t.parent_id === parent.id)
  }));

  const createTheme = useMutation({
    mutationFn: async (theme: Partial<SurveyTheme>) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from('survey_themes')
        .insert({
          survey_id: surveyId,
          name: theme.name,
          name_ar: theme.name_ar,
          description: theme.description,
          description_ar: theme.description_ar,
          color: theme.color || '#3b82f6',
          parent_id: theme.parent_id,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey-themes', surveyId] });
      toast({ title: 'Theme created successfully' });
    },
    onError: (error) => {
      toast({ title: 'Failed to create theme', description: error.message, variant: 'destructive' });
    },
  });

  const updateTheme = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<SurveyTheme> & { id: string }) => {
      const { data, error } = await supabase
        .from('survey_themes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey-themes', surveyId] });
      toast({ title: 'Theme updated successfully' });
    },
    onError: (error) => {
      toast({ title: 'Failed to update theme', description: error.message, variant: 'destructive' });
    },
  });

  const deleteTheme = useMutation({
    mutationFn: async (themeId: string) => {
      const { error } = await supabase
        .from('survey_themes')
        .delete()
        .eq('id', themeId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['survey-themes', surveyId] });
      toast({ title: 'Theme deleted successfully' });
    },
    onError: (error) => {
      toast({ title: 'Failed to delete theme', description: error.message, variant: 'destructive' });
    },
  });

  return {
    themes,
    hierarchicalThemes,
    isLoading,
    createTheme,
    updateTheme,
    deleteTheme,
  };
}
