import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useProjectDocuments } from '@/hooks/useProjectDocuments';
import { Download, Trash2, File, FileText, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';

interface ProjectDocumentsProps {
  projectId: string;
}

export default function ProjectDocuments({ projectId }: ProjectDocumentsProps) {
  const { language } = useLanguage();
  const { documents, isLoading, downloadDocument, deleteDocument, formatFileSize } = useProjectDocuments(projectId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Project Documents' : 'مستندات المشروع'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="h-10 w-10 rounded" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <Skeleton className="h-9 w-24" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Project Documents' : 'مستندات المشروع'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {language === 'en' ? 'No documents yet' : 'لا توجد مستندات بعد'}
            </h3>
            <p className="text-muted-foreground text-sm">
              {language === 'en' 
                ? 'Documents uploaded during project creation will appear here' 
                : 'ستظهر المستندات المحملة أثناء إنشاء المشروع هنا'
              }
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{language === 'en' ? 'Project Documents' : 'مستندات المشروع'}</CardTitle>
          <Badge variant="secondary">
            {documents.length} {language === 'en' ? 'document(s)' : 'مستند'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex-shrink-0">
                  <File className="h-10 w-10 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate mb-1">{doc.file_name}</h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(doc.created_at), 'PP')}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {doc.uploader_name}
                    </span>
                    <span>{formatFileSize(doc.file_size)}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadDocument(doc.file_path, doc.file_name)}
                >
                  <Download className="h-4 w-4" />
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {language === 'en' ? 'Delete Document' : 'حذف المستند'}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {language === 'en' 
                          ? `Are you sure you want to delete "${doc.file_name}"? This action cannot be undone.`
                          : `هل أنت متأكد من حذف "${doc.file_name}"؟ لا يمكن التراجع عن هذا الإجراء.`
                        }
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>
                        {language === 'en' ? 'Cancel' : 'إلغاء'}
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteDocument({ id: doc.id, filePath: doc.file_path })}
                        className="bg-destructive hover:bg-destructive/90"
                      >
                        {language === 'en' ? 'Delete' : 'حذف'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
