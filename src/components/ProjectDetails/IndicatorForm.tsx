import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/contexts/LanguageContext';
import { useIndicatorCalculation } from '@/hooks/useIndicatorCalculation';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Indicator } from '@/hooks/useIndicators';
import { Calculator, Link as LinkIcon, X, RefreshCw } from 'lucide-react';

const indicatorSchema = z.object({
  name: z.string().min(1, 'Indicator name is required').max(255, 'Name must be less than 255 characters'),
  type: z.enum(['numeric', 'percentage', 'qualitative', 'text'], {
    required_error: 'Indicator format is required',
  }),
  target_value: z.string().min(1, 'Target value is required'),
  actual_value: z.string().optional().default(''),
  unit: z.string().optional().default(''),
  source_library: z.enum(['sdg', 'iris', 'esg', 'custom'], {
    required_error: 'Source library is required',
  }),
  calculation_type: z.enum(['sum', 'average', 'median', 'last_collected'], {
    required_error: 'Calculation type is required',
  }),
  description: z.string().optional().default(''),
  sdg_indicator: z.string().optional().default(''),
  iris_indicator: z.string().optional().default(''),
  esg_indicator: z.string().optional().default(''),
  auto_calculate: z.boolean().optional().default(false),
});

type IndicatorFormData = z.infer<typeof indicatorSchema>;

interface IndicatorFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  indicator?: Indicator | null;
  onSave: (data: IndicatorFormData) => void;
  isLoading?: boolean;
  projectId: string;
}

export default function IndicatorForm({ 
  open, 
  onOpenChange, 
  indicator, 
  onSave, 
  isLoading = false,
  projectId
}: IndicatorFormProps) {
  const { language } = useLanguage();
  const isEditing = !!indicator;
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('');

  // Fetch available survey questions for this project
  const { data: availableQuestions = [] } = useQuery({
    queryKey: ['project-survey-questions', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_questions')
        .select(`
          id,
          question_text,
          question_type,
          survey_id,
          surveys!inner (
            id,
            title,
            project_id
          )
        `)
        .eq('surveys.project_id', projectId);

      if (error) throw error;
      return data || [];
    },
    enabled: open && !!projectId,
  });

  // Use the indicator calculation hook
  const {
    linkedQuestions,
    isLoadingLinks,
    linkIndicatorToQuestion,
    unlinkIndicatorFromQuestion,
    triggerCalculation,
    calculationHistory,
  } = useIndicatorCalculation(indicator?.id);

  const form = useForm<IndicatorFormData>({
    resolver: zodResolver(indicatorSchema),
    defaultValues: {
      name: '',
      type: 'numeric',
      target_value: '',
      actual_value: '',
      unit: '',
      source_library: 'custom',
      calculation_type: 'sum',
      description: '',
      sdg_indicator: '',
      iris_indicator: '',
      esg_indicator: '',
      auto_calculate: false,
    },
  });

  useEffect(() => {
    if (indicator && open) {
      form.reset({
        name: indicator.name,
        type: indicator.type,
        target_value: indicator.target_value,
        actual_value: indicator.actual_value || '',
        unit: indicator.unit || '',
        source_library: indicator.source_library || 'custom',
        calculation_type: indicator.calculation_type || 'sum',
        description: indicator.description || '',
        sdg_indicator: indicator.sdg_indicator || '',
        iris_indicator: indicator.iris_indicator || '',
        esg_indicator: indicator.esg_indicator || '',
        auto_calculate: indicator.auto_calculate || false,
      });
    } else if (!indicator && open) {
      form.reset();
    }
  }, [indicator, open, form]);

  const handleSubmit = (data: IndicatorFormData) => {
    onSave(data);
  };

  const handleClose = () => {
    form.reset();
    setSelectedQuestionId('');
    onOpenChange(false);
  };

  const handleLinkQuestion = () => {
    if (selectedQuestionId && indicator?.id) {
      linkIndicatorToQuestion.mutate({ questionId: selectedQuestionId });
      setSelectedQuestionId('');
    }
  };

  const handleUnlinkQuestion = (linkId: string) => {
    unlinkIndicatorFromQuestion.mutate({ linkId });
  };

  const handleTriggerCalculation = () => {
    if (indicator?.id) {
      triggerCalculation.mutate();
    }
  };

  // Filter out already linked questions
  const unlinkedQuestions = availableQuestions.filter(
    (q: any) => !linkedQuestions.some((lq: any) => lq.question_id === q.id)
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing 
              ? (language === 'en' ? 'Edit Indicator' : 'تعديل المؤشر')
              : (language === 'en' ? 'Add New Indicator' : 'إضافة مؤشر جديد')
            }
          </DialogTitle>
          <DialogDescription>
            {language === 'en' 
              ? 'Enter the details for the indicator. Required fields are marked with *'
              : 'أدخل تفاصيل المؤشر. الحقول المطلوبة مميزة بـ *'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>
                      {language === 'en' ? 'Indicator Name' : 'اسم المؤشر'} *
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={language === 'en' ? 'Enter indicator name' : 'أدخل اسم المؤشر'}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Indicator Format' : 'تنسيق المؤشر'} *
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'en' ? 'Select format' : 'اختر التنسيق'} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="numeric">
                          {language === 'en' ? 'Numeric' : 'رقمي'}
                        </SelectItem>
                        <SelectItem value="percentage">
                          {language === 'en' ? 'Percentage' : 'نسبة مئوية'}
                        </SelectItem>
                        <SelectItem value="qualitative">
                          {language === 'en' ? 'Qualitative' : 'نوعي'}
                        </SelectItem>
                        <SelectItem value="text">
                          {language === 'en' ? 'Text' : 'نص'}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="source_library"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Source Library' : 'مكتبة المصدر'} *
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'en' ? 'Select source' : 'اختر المصدر'} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sdg">SDGs</SelectItem>
                        <SelectItem value="iris">IRIS+</SelectItem>
                        <SelectItem value="esg">ESG</SelectItem>
                        <SelectItem value="custom">
                          {language === 'en' ? 'Custom' : 'مخصص'}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="calculation_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Calculation Type' : 'نوع الحساب'} *
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'en' ? 'Select calculation' : 'اختر الحساب'} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sum">
                          {language === 'en' ? 'Sum' : 'مجموع'}
                        </SelectItem>
                        <SelectItem value="average">
                          {language === 'en' ? 'Average' : 'متوسط'}
                        </SelectItem>
                        <SelectItem value="median">
                          {language === 'en' ? 'Median' : 'وسيط'}
                        </SelectItem>
                        <SelectItem value="last_collected">
                          {language === 'en' ? 'Last Collected Result' : 'آخر نتيجة مجمعة'}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="target_value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Target Value' : 'القيمة المستهدفة'} *
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={language === 'en' ? 'Enter target value' : 'أدخل القيمة المستهدفة'}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="actual_value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Actual Value' : 'القيمة الفعلية'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={language === 'en' ? 'Enter actual value' : 'أدخل القيمة الفعلية'}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Unit' : 'الوحدة'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={language === 'en' ? 'e.g., students, %, points' : 'مثل: طلاب، %، نقاط'}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('source_library') === 'sdg' && (
                <FormField
                  control={form.control}
                  name="sdg_indicator"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {language === 'en' ? 'SDG Indicator Code' : 'رمز مؤشر SDG'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={language === 'en' ? 'e.g., 4.1.1' : 'مثل: 4.1.1'}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {form.watch('source_library') === 'iris' && (
                <FormField
                  control={form.control}
                  name="iris_indicator"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {language === 'en' ? 'IRIS+ Indicator Code' : 'رمز مؤشر IRIS+'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={language === 'en' ? 'e.g., PI7654' : 'مثل: PI7654'}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {form.watch('source_library') === 'esg' && (
                <FormField
                  control={form.control}
                  name="esg_indicator"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {language === 'en' ? 'ESG Indicator Code' : 'رمز مؤشر ESG'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={language === 'en' ? 'e.g., E1.1' : 'مثل: E1.1'}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {language === 'en' ? 'Description / Notes' : 'الوصف / الملاحظات'}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={language === 'en' 
                        ? 'Enter description or notes about this indicator...'
                        : 'أدخل وصف أو ملاحظات حول هذا المؤشر...'
                      }
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Survey Question Linking Section - Only shown when editing */}
            {isEditing && indicator?.id && (
              <>
                <Separator className="my-6" />
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <LinkIcon className="h-5 w-5" />
                        {language === 'en' ? 'Link to Survey Questions' : 'ربط بأسئلة المسح'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {language === 'en' 
                          ? 'Link survey questions to automatically calculate this indicator'
                          : 'ربط أسئلة المسح لحساب هذا المؤشر تلقائياً'
                        }
                      </p>
                    </div>
                    {linkedQuestions.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleTriggerCalculation}
                        disabled={triggerCalculation.isPending}
                      >
                        <Calculator className="h-4 w-4 mr-2" />
                        {triggerCalculation.isPending 
                          ? (language === 'en' ? 'Calculating...' : 'جاري الحساب...')
                          : (language === 'en' ? 'Calculate Now' : 'احسب الآن')
                        }
                      </Button>
                    )}
                  </div>

                  {/* Auto-Calculate Toggle */}
                  <FormField
                    control={form.control}
                    name="auto_calculate"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">
                            {language === 'en' ? 'Auto-Calculate' : 'الحساب التلقائي'}
                          </FormLabel>
                          <p className="text-sm text-muted-foreground">
                            {language === 'en' 
                              ? 'Automatically recalculate this indicator when new survey responses are submitted'
                              : 'إعادة حساب هذا المؤشر تلقائياً عند إرسال استجابات مسح جديدة'
                            }
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Display Linked Questions */}
                  {linkedQuestions.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">
                        {language === 'en' ? 'Linked Questions:' : 'الأسئلة المربوطة:'}
                      </p>
                      <div className="space-y-2">
                        {linkedQuestions.map((link: any) => (
                          <div
                            key={link.id}
                            className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-sm">
                                {link.survey_questions?.question_text}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {language === 'en' ? 'Survey:' : 'المسح:'} {link.survey_questions?.surveys?.title}
                                {' '}<Badge variant="outline" className="ml-2">{link.survey_questions?.question_type}</Badge>
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUnlinkQuestion(link.id)}
                              disabled={unlinkIndicatorFromQuestion.isPending}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Add New Question Link */}
                  {unlinkedQuestions.length > 0 && (
                    <div className="flex gap-2">
                      <Select value={selectedQuestionId} onValueChange={setSelectedQuestionId}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder={language === 'en' ? 'Select a question to link' : 'اختر سؤالاً للربط'} />
                        </SelectTrigger>
                        <SelectContent>
                          {unlinkedQuestions.map((question: any) => (
                            <SelectItem key={question.id} value={question.id}>
                              {question.surveys?.title} - {question.question_text}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        onClick={handleLinkQuestion}
                        disabled={!selectedQuestionId || linkIndicatorToQuestion.isPending}
                      >
                        <LinkIcon className="h-4 w-4 mr-2" />
                        {language === 'en' ? 'Link' : 'ربط'}
                      </Button>
                    </div>
                  )}

                  {linkedQuestions.length === 0 && unlinkedQuestions.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      {language === 'en' 
                        ? 'No survey questions available in this project.'
                        : 'لا توجد أسئلة مسح متاحة في هذا المشروع.'
                      }
                    </p>
                  )}

                  {/* Calculation History */}
                  {calculationHistory.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium flex items-center gap-2">
                        <RefreshCw className="h-4 w-4" />
                        {language === 'en' ? 'Recent Calculations:' : 'الحسابات الأخيرة:'}
                      </p>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {calculationHistory.slice(0, 5).map((calc: any) => (
                          <div key={calc.id} className="text-xs p-2 bg-muted/30 rounded">
                            <span className="font-medium">{calc.new_value}</span>
                            {' '}<span className="text-muted-foreground">
                              ({new Date(calc.calculated_at).toLocaleDateString()})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
              >
                {language === 'en' ? 'Cancel' : 'إلغاء'}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading 
                  ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...')
                  : isEditing 
                    ? (language === 'en' ? 'Update Indicator' : 'تحديث المؤشر')
                    : (language === 'en' ? 'Add Indicator' : 'إضافة المؤشر')
                }
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}