import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

interface ProjectDocument {
  id: string;
  project_id: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  uploaded_by: string | null;
  created_at: string;
  uploader_name?: string;
}

export function useProjectDocuments(projectId: string) {
  const { language } = useLanguage();
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery({
    queryKey: ['project-documents', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_documents')
        .select(`
          *,
          profiles:uploaded_by (
            name
          )
        `)
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map((doc: any) => ({
        ...doc,
        uploader_name: doc.profiles?.name || 'Unknown',
      })) as ProjectDocument[];
    },
    enabled: !!projectId,
  });

  const downloadDocument = async (filePath: string, fileName: string) => {
    try {
      // Create signed URL for download
      const { data, error } = await supabase.storage
        .from('project-documents')
        .createSignedUrl(filePath, 3600); // 1 hour expiry

      if (error) throw error;

      // Trigger download
      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(
        language === 'en' ? 'Document downloaded successfully' : 'تم تنزيل المستند بنجاح'
      );
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error(
        language === 'en' ? 'Failed to download document' : 'فشل تنزيل المستند'
      );
    }
  };

  const deleteDocumentMutation = useMutation({
    mutationFn: async ({ id, filePath }: { id: string; filePath: string }) => {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('project-documents')
        .remove([filePath]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('project_documents')
        .delete()
        .eq('id', id);

      if (dbError) throw dbError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-documents', projectId] });
      toast.success(
        language === 'en' ? 'Document deleted successfully' : 'تم حذف المستند بنجاح'
      );
    },
    onError: (error) => {
      console.error('Error deleting document:', error);
      toast.error(
        language === 'en' ? 'Failed to delete document' : 'فشل حذف المستند'
      );
    },
  });

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  return {
    documents: documents || [],
    isLoading,
    downloadDocument,
    deleteDocument: deleteDocumentMutation.mutateAsync,
    formatFileSize,
  };
}
