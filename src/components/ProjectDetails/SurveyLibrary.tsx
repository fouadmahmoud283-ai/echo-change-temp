import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Clock, FileText, Eye, Import } from 'lucide-react';
import { surveyTemplates, getSurveyTemplatesByCategory, searchSurveyTemplates } from '@/data/surveyTemplates';
import { SurveyTemplate, SurveyCategory } from '@/types/surveyTemplate';

interface SurveyLibraryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (template: SurveyTemplate) => void;
}

export function SurveyLibrary({ open, onOpenChange, onImport }: SurveyLibraryProps) {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SurveyCategory | 'all'>('all');
  const [previewTemplate, setPreviewTemplate] = useState<SurveyTemplate | null>(null);

  const filteredTemplates = searchQuery 
    ? searchSurveyTemplates(searchQuery)
    : getSurveyTemplatesByCategory(selectedCategory);

  const handleImport = (template: SurveyTemplate) => {
    onImport(template);
    onOpenChange(false);
  };

  const categories = [
    { value: 'all', label: language === 'en' ? 'All Templates' : 'جميع القوالب' },
    { value: 'health', label: language === 'en' ? 'Health & Well-being' : 'الصحة والرفاهية' },
    { value: 'demographics', label: language === 'en' ? 'Demographics' : 'التركيبة السكانية' },
    { value: 'satisfaction', label: language === 'en' ? 'Satisfaction' : 'الرضا' },
    { value: 'impact', label: language === 'en' ? 'Impact Assessment' : 'تقييم الأثر' },
    { value: 'registration', label: language === 'en' ? 'Registration' : 'التسجيل' },
  ];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <FileText className="h-6 w-6" />
              {language === 'en' ? 'Survey Library' : 'مكتبة الاستطلاعات'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Choose from standardized survey templates including WHO surveys and more.'
                : 'اختر من قوالب الاستطلاعات الموحدة بما في ذلك استطلاعات منظمة الصحة العالمية والمزيد.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === 'en' ? 'Search survey templates...' : 'ابحث عن قوالب الاستطلاعات...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Categories */}
            <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as SurveyCategory | 'all')}>
              <TabsList className="grid w-full grid-cols-6">
                {categories.map((cat) => (
                  <TabsTrigger key={cat.value} value={cat.value} className="text-xs">
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Templates Grid */}
            <ScrollArea className="h-[450px] pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTemplates.map((template) => (
                  <Card key={template.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <span className="text-2xl">{template.icon}</span>
                          <CardTitle className="text-base leading-tight">
                            {language === 'en' ? template.name : template.name_ar}
                          </CardTitle>
                        </div>
                      </div>
                      <CardDescription className="text-xs line-clamp-2">
                        {language === 'en' ? template.description : template.description_ar}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-0">
                      {/* Metadata */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          <span>{template.questions.length} {language === 'en' ? 'questions' : 'سؤال'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{template.estimated_time} {language === 'en' ? 'min' : 'دقيقة'}</span>
                        </div>
                      </div>

                      {/* Source Badge */}
                      <Badge variant="secondary" className="text-xs">
                        {template.source}
                      </Badge>

                      {/* Actions */}
                      <div className="flex gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setPreviewTemplate(template)}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          {language === 'en' ? 'Preview' : 'معاينة'}
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => handleImport(template)}
                        >
                          <Import className="h-3 w-3 mr-1" />
                          {language === 'en' ? 'Import' : 'استيراد'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredTemplates.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  {language === 'en' 
                    ? 'No survey templates found. Try adjusting your search.'
                    : 'لم يتم العثور على قوالب استطلاعات. حاول تعديل البحث الخاص بك.'}
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      {previewTemplate && (
        <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
          <DialogContent className="max-w-3xl max-h-[85vh]">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <span className="text-2xl">{previewTemplate.icon}</span>
                {language === 'en' ? previewTemplate.name : previewTemplate.name_ar}
              </DialogTitle>
              <DialogDescription>
                {language === 'en' ? previewTemplate.description : previewTemplate.description_ar}
              </DialogDescription>
            </DialogHeader>

            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                {/* Metadata */}
                <div className="flex items-center gap-4 text-sm">
                  <Badge>{previewTemplate.source}</Badge>
                  <span className="text-muted-foreground">
                    {previewTemplate.questions.length} {language === 'en' ? 'questions' : 'سؤال'}
                  </span>
                  <span className="text-muted-foreground">
                    ~{previewTemplate.estimated_time} {language === 'en' ? 'minutes' : 'دقيقة'}
                  </span>
                </div>

                {/* Questions Preview */}
                <div className="space-y-3">
                  <h4 className="font-semibold">
                    {language === 'en' ? 'Questions Preview' : 'معاينة الأسئلة'}
                  </h4>
                  {previewTemplate.questions.map((question, index) => (
                    <Card key={index}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                          {index + 1}. {language === 'en' ? question.question_text : (question.question_text_ar || question.question_text)}
                          {question.is_required && <span className="text-destructive ml-1">*</span>}
                        </CardTitle>
                        {question.hint && (
                          <CardDescription className="text-xs">
                            {language === 'en' ? question.hint : (question.hint_ar || question.hint)}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="pb-3">
                        <Badge variant="outline" className="text-xs">
                          {question.question_type}
                        </Badge>
                        {question.options && (
                          <div className="mt-2 text-xs text-muted-foreground">
                            {language === 'en' ? 'Options: ' : 'الخيارات: '}
                            {(language === 'en' ? question.options : (question.options_ar || question.options)).join(', ')}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </ScrollArea>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setPreviewTemplate(null)}>
                {language === 'en' ? 'Close' : 'إغلاق'}
              </Button>
              <Button onClick={() => {
                handleImport(previewTemplate);
                setPreviewTemplate(null);
              }}>
                <Import className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Import This Survey' : 'استيراد هذا الاستطلاع'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
