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
  level: z.enum(['goal', 'outcome', 'output', 'activity']),
  statement: z.string().min(1, 'Statement is required'),
  description: z.string().optional(),
  assumptions: z.string().optional(),
  indicator_id: z.string().optional(),
  parent_id: z.string().optional(),
  order_index: z.number().default(0),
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
    level: item?.level || 'activity',
    statement: item?.statement || '',
    description: item?.description || '',
    assumptions: item?.assumptions || '',
    indicator_id: item?.indicator_id || '',
    parent_id: item?.parent_id || '',
    order_index: item?.order_index || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setFormData({
        level: item.level,
        statement: item.statement,
        description: item.description || '',
        assumptions: item.assumptions || '',
        indicator_id: item.indicator_id || '',
        parent_id: item.parent_id || '',
        order_index: item.order_index,
      });
    } else {
      setFormData({
        level: 'activity',
        statement: '',
        description: '',
        assumptions: '',
        indicator_id: '',
        parent_id: '',
        order_index: 0,
      });
    }
    setErrors({});
  }, [item, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const validatedData = logframeSchema.parse(formData);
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

  const getAvailableParentsByLevel = () => {
    switch (formData.level) {
      case 'outcome':
        return availableParents.filter(p => p.level === 'goal');
      case 'output':
        return availableParents.filter(p => p.level === 'outcome');
      case 'activity':
        return availableParents.filter(p => p.level === 'output');
      default:
        return [];
    }
  };

  const levelLabels = {
    en: {
      goal: 'Goal',
      outcome: 'Outcome', 
      output: 'Output',
      activity: 'Activity'
    },
    ar: {
      goal: 'الهدف',
      outcome: 'النتيجة',
      output: 'المخرج',
      activity: 'النشاط'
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
          {/* Level Selection */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Level' : 'المستوى'}</Label>
            <Select 
              value={formData.level} 
              onValueChange={(value: any) => setFormData({ ...formData, level: value, parent_id: '' })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="goal">{levelLabels[language].goal}</SelectItem>
                <SelectItem value="outcome">{levelLabels[language].outcome}</SelectItem>
                <SelectItem value="output">{levelLabels[language].output}</SelectItem>
                <SelectItem value="activity">{levelLabels[language].activity}</SelectItem>
              </SelectContent>
            </Select>
            {errors.level && <p className="text-sm text-red-600">{errors.level}</p>}
          </div>

          {/* Parent Selection */}
          {formData.level !== 'goal' && (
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
                  {getAvailableParentsByLevel().map((parent) => (
                    <SelectItem key={parent.id} value={parent.id}>
                      {parent.statement}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Statement */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Statement' : 'البيان'}</Label>
            <Textarea
              value={formData.statement}
              onChange={(e) => setFormData({ ...formData, statement: e.target.value })}
              placeholder={language === 'en' 
                ? 'Enter the logframe statement...' 
                : 'أدخل بيان الإطار المنطقي...'
              }
              className="min-h-[80px]"
            />
            {errors.statement && <p className="text-sm text-red-600">{errors.statement}</p>}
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

          {/* Assumptions */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Assumptions & Risks' : 'الافتراضات والمخاطر'}</Label>
            <Textarea
              value={formData.assumptions}
              onChange={(e) => setFormData({ ...formData, assumptions: e.target.value })}
              placeholder={language === 'en' 
                ? 'Key assumptions and potential risks...' 
                : 'الافتراضات الرئيسية والمخاطر المحتملة...'
              }
              className="min-h-[60px]"
            />
          </div>

          {/* Linked Indicator */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Linked Indicator' : 'المؤشر المرتبط'}</Label>
            <Select 
              value={formData.indicator_id} 
              onValueChange={(value) => setFormData({ ...formData, indicator_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={language === 'en' ? 'Select indicator (optional)' : 'اختر مؤشر (اختياري)'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{language === 'en' ? 'No indicator' : 'بدون مؤشر'}</SelectItem>
                {indicators.map((indicator) => (
                  <SelectItem key={indicator.id} value={indicator.id}>
                    {indicator.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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