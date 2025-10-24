import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useReportSchedules, ReportSchedule } from '@/hooks/useReportSchedules';
import { useReportTemplates } from '@/hooks/useReportTemplates';
import { toast } from 'sonner';

interface ReportScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  editingSchedule?: ReportSchedule | null;
}

export function ReportScheduleDialog({ open, onOpenChange, projectId, editingSchedule }: ReportScheduleDialogProps) {
  const { language } = useLanguage();
  const { createSchedule, updateSchedule } = useReportSchedules(projectId);
  const { templates } = useReportTemplates();

  const [frequency, setFrequency] = useState<'weekly' | 'monthly' | 'quarterly'>(
    editingSchedule?.frequency || 'monthly'
  );
  const [templateId, setTemplateId] = useState(editingSchedule?.report_template_id || '');
  const [recipients, setRecipients] = useState(editingSchedule?.recipients?.join(', ') || '');
  const [isActive, setIsActive] = useState(editingSchedule?.is_active ?? true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!templateId) {
      toast.error(language === 'en' ? 'Please select a template' : 'يرجى اختيار قالب');
      return;
    }

    if (!recipients.trim()) {
      toast.error(language === 'en' ? 'Please add at least one recipient' : 'يرجى إضافة مستلم واحد على الأقل');
      return;
    }

    const emailList = recipients.split(',').map(e => e.trim()).filter(e => e);
    
    setIsSubmitting(true);
    try {
      const scheduleData = {
        project_id: projectId,
        report_template_id: templateId,
        frequency,
        recipients: emailList,
        is_active: isActive,
      };

      if (editingSchedule) {
        await updateSchedule.mutateAsync({ id: editingSchedule.id, ...scheduleData });
      } else {
        await createSchedule.mutateAsync(scheduleData);
      }
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving schedule:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editingSchedule
              ? language === 'en' ? 'Edit Report Schedule' : 'تعديل جدول التقرير'
              : language === 'en' ? 'Create Report Schedule' : 'إنشاء جدول تقرير'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Report Template' : 'قالب التقرير'}</Label>
            <Select value={templateId} onValueChange={setTemplateId}>
              <SelectTrigger>
                <SelectValue placeholder={language === 'en' ? 'Select template' : 'اختر القالب'} />
              </SelectTrigger>
              <SelectContent>
                {templates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{language === 'en' ? 'Frequency' : 'التكرار'}</Label>
            <Select value={frequency} onValueChange={(v: any) => setFrequency(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">{language === 'en' ? 'Weekly' : 'أسبوعي'}</SelectItem>
                <SelectItem value="monthly">{language === 'en' ? 'Monthly' : 'شهري'}</SelectItem>
                <SelectItem value="quarterly">{language === 'en' ? 'Quarterly' : 'ربع سنوي'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{language === 'en' ? 'Recipients (comma-separated emails)' : 'المستلمون (بريد إلكتروني مفصول بفواصل)'}</Label>
            <Textarea
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              placeholder="user1@example.com, user2@example.com"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>{language === 'en' ? 'Active' : 'نشط'}</Label>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting
              ? language === 'en' ? 'Saving...' : 'جاري الحفظ...'
              : language === 'en' ? 'Save Schedule' : 'حفظ الجدول'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
