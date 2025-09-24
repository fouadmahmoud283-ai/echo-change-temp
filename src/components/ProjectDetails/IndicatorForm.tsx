import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Indicator } from '@/hooks/useIndicators';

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
});

type IndicatorFormData = z.infer<typeof indicatorSchema>;

interface IndicatorFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  indicator?: Indicator | null;
  onSave: (data: IndicatorFormData) => void;
  isLoading?: boolean;
}

export default function IndicatorForm({ 
  open, 
  onOpenChange, 
  indicator, 
  onSave, 
  isLoading = false 
}: IndicatorFormProps) {
  const { language } = useLanguage();
  const isEditing = !!indicator;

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
    onOpenChange(false);
  };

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