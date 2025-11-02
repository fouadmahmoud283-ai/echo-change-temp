import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useIndicators } from '@/hooks/useIndicators';
import { LogframeItem } from '@/hooks/useLogframe';
import { z } from 'zod';

const logframeSchema = z.object({
  type: z.enum(['Goal', 'Outcome', 'Output', 'Activity']),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().nullable(),
  assumptions: z.string().optional().nullable(),
  means_of_verification: z.string().optional().nullable(),
  linked_indicator_id: z.string().optional().nullable(),
  parent_id: z.string().optional().nullable(),
  order_index: z.number().default(0).nullable(),
});

interface LogframeFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: LogframeItem | null;
  onSave: (data: any) => void;
  isLoading?: boolean;
  projectId: string;
  availableParents: LogframeItem[];
}

export default function LogframeForm({ 
  open, 
  onOpenChange, 
  item, 
  onSave, 
  isLoading,
  projectId,
  availableParents 
}: LogframeFormProps) {
  const { language } = useLanguage();
  const { indicators } = useIndicators(projectId);
  
  const [formData, setFormData] = useState({
    type: item?.type || 'Activity',
    name: item?.name || '',
    description: item?.description || '',
    assumptions: item?.assumptions || '',
    means_of_verification: item?.means_of_verification || '',
    linked_indicator_id: item?.linked_indicator_id || '',
    parent_id: item?.parent_id || '',
    order_index: item?.order_index || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setFormData({
        type: item.type,
        name: item.name,
        description: item.description || '',
        assumptions: item.assumptions || '',
        means_of_verification: item.means_of_verification || '',
        linked_indicator_id: item.linked_indicator_id || '',
        parent_id: item.parent_id || '',
        order_index: item.order_index,
      });
    } else {
      setFormData({
        type: 'Activity',
        name: '',
        description: '',
        assumptions: '',
        means_of_verification: '',
        linked_indicator_id: '',
        parent_id: '',
        order_index: 0,
      });
    }
    setErrors({});
  }, [item, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Clean UUID fields: convert empty strings to null
      const cleanedData = {
        ...formData,
        linked_indicator_id: formData.linked_indicator_id?.trim() || null,
        parent_id: formData.parent_id?.trim() || null,
        description: formData.description?.trim() || null,
        assumptions: formData.assumptions?.trim() || null,
        means_of_verification: formData.means_of_verification?.trim() || null,
      };
      
      const validatedData = logframeSchema.parse(cleanedData);
      onSave(validatedData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
      }
    }
  };

  const getAvailableParentsByType = () => {
    switch (formData.type) {
      case 'Outcome':
        return availableParents.filter(p => p.type === 'Goal');
      case 'Output':
        return availableParents.filter(p => p.type === 'Outcome');
      case 'Activity':
        return availableParents.filter(p => p.type === 'Output');
      default:
        return [];
    }
  };

  const typeLabels = {
    en: {
      Goal: 'Goal',
      Outcome: 'Outcome', 
      Output: 'Output',
      Activity: 'Activity'
    },
    ar: {
      Goal: 'الهدف',
      Outcome: 'النتيجة',
      Output: 'المخرج',
      Activity: 'النشاط'
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' 
              ? (item ? 'Edit Logframe Item' : 'Add Logframe Item')
              : (item ? 'تعديل عنصر الإطار المنطقي' : 'إضافة عنصر الإطار المنطقي')
            }
          </DialogTitle>
          <DialogDescription>
            {language === 'en' 
              ? 'Create or edit a logframe item for your Theory of Change'
              : 'إنشاء أو تعديل عنصر الإطار المنطقي لنظرية التغيير الخاصة بك'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Type' : 'النوع'}</Label>
            <Select 
              value={formData.type} 
              onValueChange={(value: any) => setFormData({ ...formData, type: value, parent_id: '' })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Goal">{typeLabels[language].Goal}</SelectItem>
                <SelectItem value="Outcome">{typeLabels[language].Outcome}</SelectItem>
                <SelectItem value="Output">{typeLabels[language].Output}</SelectItem>
                <SelectItem value="Activity">{typeLabels[language].Activity}</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && <p className="text-sm text-red-600">{errors.type}</p>}
          </div>

          {/* Parent Selection */}
          {formData.type !== 'Goal' && (
            <div className="space-y-2">
              <Label>{language === 'en' ? 'Parent Item' : 'العنصر الأصلي'}</Label>
              <Select 
                value={formData.parent_id} 
                onValueChange={(value) => setFormData({ ...formData, parent_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={language === 'en' ? 'Select parent' : 'اختر العنصر الأصلي'} />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableParentsByType().map((parent) => (
                    <SelectItem key={parent.id} value={parent.id}>
                      {parent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Name */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Name' : 'الاسم'}</Label>
            <Textarea
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={language === 'en' 
                ? 'Enter the logframe name...' 
                : 'أدخل اسم الإطار المنطقي...'
              }
              className="min-h-[80px]"
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Description' : 'الوصف'}</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={language === 'en' 
                ? 'Optional description or notes...' 
                : 'وصف أو ملاحظات اختيارية...'
              }
              className="min-h-[60px]"
            />
          </div>

          {/* Linked Indicator */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Linked Indicator' : 'المؤشر المرتبط'}</Label>
            <Select 
              value={formData.linked_indicator_id} 
              onValueChange={(value) => setFormData({ ...formData, linked_indicator_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={language === 'en' ? 'Select an indicator (optional)' : 'اختر مؤشراً (اختياري)'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{language === 'en' ? 'None' : 'لا شيء'}</SelectItem>
                {indicators?.map((indicator) => (
                  <SelectItem key={indicator.id} value={indicator.id}>
                    {indicator.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Means of Verification */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Means of Verification' : 'وسائل التحقق'}</Label>
            <Textarea
              value={formData.means_of_verification}
              onChange={(e) => setFormData({ ...formData, means_of_verification: e.target.value })}
              placeholder={language === 'en' 
                ? 'How will the indicator be verified? (e.g., surveys, reports, documents...)' 
                : 'كيف سيتم التحقق من المؤشر؟ (مثل: استطلاعات، تقارير، وثائق...)'
              }
              className="min-h-[80px]"
            />
          </div>

          {/* Assumptions */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Assumptions & Risks' : 'الافتراضات والمخاطر'}</Label>
            <Textarea
              value={formData.assumptions}
              onChange={(e) => setFormData({ ...formData, assumptions: e.target.value })}
              placeholder={language === 'en' 
                ? 'What conditions must hold for success? What risks might affect this?' 
                : 'ما الشروط التي يجب أن تتحقق للنجاح؟ ما المخاطر التي قد تؤثر على ذلك؟'
              }
              className="min-h-[80px]"
            />
          </div>

          {/* Order Index */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Order' : 'الترتيب'}</Label>
            <Input
              type="number"
              value={formData.order_index}
              onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 0 })}
              min="0"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading 
                ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...') 
                : (language === 'en' ? 'Save' : 'حفظ')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}