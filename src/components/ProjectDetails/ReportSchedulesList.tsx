import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReportSchedules, ReportSchedule } from '@/hooks/useReportSchedules';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Mail, Play, Edit, Trash2, Clock } from 'lucide-react';
import { ReportScheduleDialog } from './ReportScheduleDialog';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ReportSchedulesListProps {
  projectId: string;
}

export function ReportSchedulesList({ projectId }: ReportSchedulesListProps) {
  const { language } = useLanguage();
  const { schedules, isLoading, deleteSchedule } = useReportSchedules(projectId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ReportSchedule | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState<string | null>(null);

  const handleEdit = (schedule: ReportSchedule) => {
    setEditingSchedule(schedule);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!scheduleToDelete) return;
    
    try {
      await deleteSchedule.mutateAsync(scheduleToDelete);
      setDeleteDialogOpen(false);
      setScheduleToDelete(null);
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const handleManualTrigger = async (scheduleId: string) => {
    toast.info(language === 'en' ? 'Triggering report generation...' : 'جاري تشغيل إنشاء التقرير...');
    // TODO: Call edge function to generate report manually
  };

  const getFrequencyLabel = (frequency: string) => {
    const labels: Record<string, { en: string; ar: string }> = {
      weekly: { en: 'Weekly', ar: 'أسبوعي' },
      monthly: { en: 'Monthly', ar: 'شهري' },
      quarterly: { en: 'Quarterly', ar: 'ربع سنوي' },
    };
    return labels[frequency]?.[language] || frequency;
  };

  if (isLoading) {
    return <div className="text-center py-8">{language === 'en' ? 'Loading...' : 'جاري التحميل...'}</div>;
  }

  return (
    <>
      <div className="space-y-4">
        {schedules.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              {language === 'en' ? 'No scheduled reports yet.' : 'لا توجد تقارير مجدولة بعد.'}
            </CardContent>
          </Card>
        ) : (
          schedules.map((schedule) => (
            <Card key={schedule.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      {getFrequencyLabel(schedule.frequency)} {language === 'en' ? 'Report' : 'تقرير'}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {schedule.next_run_date
                          ? new Date(schedule.next_run_date).toLocaleDateString()
                          : language === 'en' ? 'Not scheduled' : 'غير مجدول'}
                      </span>
                      {schedule.last_run_date && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {language === 'en' ? 'Last run:' : 'آخر تشغيل:'}{' '}
                          {new Date(schedule.last_run_date).toLocaleDateString()}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <Badge variant={schedule.is_active ? 'default' : 'secondary'}>
                    {schedule.is_active
                      ? language === 'en' ? 'Active' : 'نشط'
                      : language === 'en' ? 'Inactive' : 'غير نشط'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{schedule.recipients.length} {language === 'en' ? 'recipients' : 'مستلم'}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleManualTrigger(schedule.id)}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      {language === 'en' ? 'Run Now' : 'تشغيل الآن'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(schedule)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      {language === 'en' ? 'Edit' : 'تعديل'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setScheduleToDelete(schedule.id);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      {language === 'en' ? 'Delete' : 'حذف'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <ReportScheduleDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingSchedule(null);
        }}
        projectId={projectId}
        editingSchedule={editingSchedule}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Delete Schedule' : 'حذف الجدول'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en'
                ? 'Are you sure you want to delete this report schedule? This action cannot be undone.'
                : 'هل أنت متأكد من حذف جدول التقرير هذا؟ لا يمكن التراجع عن هذا الإجراء.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{language === 'en' ? 'Cancel' : 'إلغاء'}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              {language === 'en' ? 'Delete' : 'حذف'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
