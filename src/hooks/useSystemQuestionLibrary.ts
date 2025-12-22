import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface LibraryQuestion {
  id: string;
  title: string;
  title_ar?: string;
  question_text: string;
  question_text_ar?: string;
  question_type: string;
  options: string[];
  options_ar: string[];
  category: string;
  tags: string[];
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type LibraryQuestionInput = Omit<LibraryQuestion, 'id' | 'created_at' | 'updated_at'>;

export const useSystemQuestionLibrary = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: questions, isLoading, error } = useQuery({
    queryKey: ['systemQuestionLibrary'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('question_library')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as LibraryQuestion[];
    },
    enabled: !!user,
  });

  const createQuestion = useMutation({
    mutationFn: async (input: LibraryQuestionInput) => {
      const { data, error } = await supabase
        .from('question_library')
        .insert([{ ...input, created_by: user?.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemQuestionLibrary'] });
      toast.success('Question added to library');
    },
    onError: (error) => {
      console.error('Error creating question:', error);
      toast.error('Failed to add question');
    },
  });

  const updateQuestion = useMutation({
    mutationFn: async ({ id, ...input }: LibraryQuestionInput & { id: string }) => {
      const { data, error } = await supabase
        .from('question_library')
        .update(input)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemQuestionLibrary'] });
      toast.success('Question updated successfully');
    },
    onError: (error) => {
      console.error('Error updating question:', error);
      toast.error('Failed to update question');
    },
  });

  const deleteQuestion = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('question_library')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemQuestionLibrary'] });
      toast.success('Question deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting question:', error);
      toast.error('Failed to delete question');
    },
  });

  const toggleQuestionActive = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('question_library')
        .update({ is_active })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemQuestionLibrary'] });
      toast.success('Question status updated');
    },
    onError: (error) => {
      console.error('Error toggling question:', error);
      toast.error('Failed to update question status');
    },
  });

  return {
    questions: questions || [],
    isLoading,
    error,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    toggleQuestionActive,
  };
};
