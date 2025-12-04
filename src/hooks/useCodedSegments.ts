import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { CodedSegment } from '@/types/qualitative';

export function useCodedSegments(surveyId: string, questionId?: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: segments = [], isLoading } = useQuery({
    queryKey: ['coded-segments', surveyId, questionId],
    queryFn: async () => {
      let query = supabase
        .from('survey_coded_segments')
        .select(`
          *,
          theme:survey_themes(*)
        `)
        .order('created_at', { ascending: false });

      // Filter by survey through responses
      const { data: responses } = await supabase
        .from('survey_responses')
        .select('id')
        .eq('survey_id', surveyId);

      if (responses && responses.length > 0) {
        const responseIds = responses.map(r => r.id);
        query = query.in('response_id', responseIds);
      }

      if (questionId) {
        query = query.eq('question_id', questionId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as CodedSegment[];
    },
    enabled: !!surveyId,
  });

  const createSegment = useMutation({
    mutationFn: async (segment: Omit<CodedSegment, 'id' | 'created_at' | 'theme'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from('survey_coded_segments')
        .insert({
          ...segment,
          coded_by: user?.id,
        })
        .select(`*, theme:survey_themes(*)`)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coded-segments', surveyId] });
      toast({ title: 'Segment coded successfully' });
    },
    onError: (error) => {
      toast({ title: 'Failed to code segment', description: error.message, variant: 'destructive' });
    },
  });

  const updateSegment = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CodedSegment> & { id: string }) => {
      const { data, error } = await supabase
        .from('survey_coded_segments')
        .update(updates)
        .eq('id', id)
        .select(`*, theme:survey_themes(*)`)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coded-segments', surveyId] });
      toast({ title: 'Segment updated successfully' });
    },
    onError: (error) => {
      toast({ title: 'Failed to update segment', description: error.message, variant: 'destructive' });
    },
  });

  const deleteSegment = useMutation({
    mutationFn: async (segmentId: string) => {
      const { error } = await supabase
        .from('survey_coded_segments')
        .delete()
        .eq('id', segmentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coded-segments', surveyId] });
      toast({ title: 'Segment removed successfully' });
    },
    onError: (error) => {
      toast({ title: 'Failed to remove segment', description: error.message, variant: 'destructive' });
    },
  });

  // Get segments grouped by theme
  const segmentsByTheme = segments.reduce((acc, segment) => {
    const themeId = segment.theme_id;
    if (!acc[themeId]) {
      acc[themeId] = [];
    }
    acc[themeId].push(segment);
    return acc;
  }, {} as Record<string, CodedSegment[]>);

  return {
    segments,
    segmentsByTheme,
    isLoading,
    createSegment,
    updateSegment,
    deleteSegment,
  };
}
