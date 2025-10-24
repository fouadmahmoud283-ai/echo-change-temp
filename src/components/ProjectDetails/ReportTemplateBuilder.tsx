import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useReportTemplates, ReportTemplate } from '@/hooks/useReportTemplates';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GripVertical } from 'lucide-react';

interface ReportTemplateBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTemplate?: ReportTemplate | null;
}

const availableSections = [
  { id: 'overview', label: { en: 'Project Overview', ar: 'نظرة عامة على المشروع' } },
  { id: 'indicators', label: { en: 'Key Indicators', ar: 'المؤشرات الرئيسية' } },
  { id: 'financials', label: { en: 'Financial Summary', ar: 'الملخص المالي' } },
  { id: 'beneficiaries', label: { en: 'Beneficiaries', ar: 'المستفيدون' } },
  { id: 'logframe', label: { en: 'Logframe', ar: 'الإطار المنطقي' } },
  { id: 'surveys', label: { en: 'Surveys & Data Collection', ar: 'الاستطلاعات وجمع البيانات' } },
  { id: 'timeline', label: { en: 'Project Timeline', ar: 'الجدول الزمني للمشروع' } },
  { id: 'team', label: { en: 'Team Members', ar: 'أعضاء الفريق' } },
];

export function ReportTemplateBuilder({ open, onOpenChange, editingTemplate }: ReportTemplateBuilderProps) {
  const { language } = useLanguage();
  const { createTemplate, updateTemplate } = useReportTemplates();

  const [name, setName] = useState(editingTemplate?.name || '');
  const [description, setDescription] = useState(editingTemplate?.description || '');
  const [templateType, setTemplateType] = useState<ReportTemplate['template_type']>(
    editingTemplate?.template_type || 'standard'
  );
  const [selectedSections, setSelectedSections] = useState<string[]>(
    editingTemplate?.sections || ['overview', 'indicators', 'financials']
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleSection = (sectionId: string) => {
    setSelectedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const templateData = {
        name,
        description,
        template_type: templateType,
        sections: selectedSections,
        default_filters: {},
        is_system: false,
      };

      if (editingTemplate) {
        await updateTemplate.mutateAsync({ id: editingTemplate.id, ...templateData });
      } else {
        await createTemplate.mutateAsync(templateData);
      }

      onOpenChange(false);
    } catch (error) {
      console.error('Error saving template:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingTemplate
              ? language === 'en' ? 'Edit Report Template' : 'تعديل قالب التقرير'
              : language === 'en' ? 'Create Report Template' : 'إنشاء قالب تقرير'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Template Name' : 'اسم القالب'}</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'en' ? 'e.g., Monthly Progress Report' : 'مثل: تقرير التقدم الشهري'}
            />
          </div>

          <div className="space-y-2">
            <Label>{language === 'en' ? 'Description' : 'الوصف'}</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={language === 'en' ? 'Optional description' : 'وصف اختياري'}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>{language === 'en' ? 'Template Type' : 'نوع القالب'}</Label>
            <Select value={templateType} onValueChange={(v: any) => setTemplateType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">{language === 'en' ? 'Standard' : 'قياسي'}</SelectItem>
                <SelectItem value="donor">{language === 'en' ? 'Donor Report' : 'تقرير الجهة المانحة'}</SelectItem>
                <SelectItem value="impact">{language === 'en' ? 'Impact Report' : 'تقرير الأثر'}</SelectItem>
                <SelectItem value="monthly">{language === 'en' ? 'Monthly Report' : 'تقرير شهري'}</SelectItem>
                <SelectItem value="quarterly">{language === 'en' ? 'Quarterly Report' : 'تقرير ربع سنوي'}</SelectItem>
                <SelectItem value="annual">{language === 'en' ? 'Annual Report' : 'تقرير سنوي'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>{language === 'en' ? 'Report Sections' : 'أقسام التقرير'}</Label>
            <Card>
              <CardHeader>
                <CardDescription>
                  {language === 'en'
                    ? 'Select and order the sections to include in this report template'
                    : 'حدد واطلب الأقسام التي تريد تضمينها في قالب التقرير هذا'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {availableSections.map((section) => (
                  <div
                    key={section.id}
                    className="flex items-center space-x-2 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                    <Checkbox
                      id={section.id}
                      checked={selectedSections.includes(section.id)}
                      onCheckedChange={() => toggleSection(section.id)}
                    />
                    <Label
                      htmlFor={section.id}
                      className="flex-1 cursor-pointer"
                    >
                      {section.label[language]}
                    </Label>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !name.trim()}>
            {isSubmitting
              ? language === 'en' ? 'Saving...' : 'جاري الحفظ...'
              : language === 'en' ? 'Save Template' : 'حفظ القالب'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
