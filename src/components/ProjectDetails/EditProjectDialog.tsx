import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useProjects } from '@/hooks/useProjects';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import MENAMultiLocationSelector, { MENALocation } from '@/components/Projects/MENAMultiLocationSelector';

interface EditProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: {
    id: string;
    name: string;
    description?: string;
    start_date: string;
    end_date: string;
    budget?: number;
    currency?: string;
    donor?: string;
    sdgs?: number[];
    location?: any;
  };
  onSuccess?: () => void;
}

const currencies = [
  { value: 'USD', label: '$ (USD)' },
  { value: 'EUR', label: '€ (EUR)' },
  { value: 'GBP', label: '£ (GBP)' },
  { value: 'SAR', label: '﷼ (SAR)' },
  { value: 'AED', label: 'د.إ (AED)' },
];

const sdgOptions = [
  { id: 1, name: 'No Poverty' },
  { id: 2, name: 'Zero Hunger' },
  { id: 3, name: 'Good Health and Well-being' },
  { id: 4, name: 'Quality Education' },
  { id: 5, name: 'Gender Equality' },
  { id: 6, name: 'Clean Water and Sanitation' },
  { id: 7, name: 'Affordable and Clean Energy' },
  { id: 8, name: 'Decent Work and Economic Growth' },
  { id: 9, name: 'Industry, Innovation and Infrastructure' },
  { id: 10, name: 'Reduced Inequalities' },
  { id: 11, name: 'Sustainable Cities and Communities' },
  { id: 12, name: 'Responsible Consumption and Production' },
  { id: 13, name: 'Climate Action' },
  { id: 14, name: 'Life Below Water' },
  { id: 15, name: 'Life on Land' },
  { id: 16, name: 'Peace, Justice and Strong Institutions' },
  { id: 17, name: 'Partnerships for the Goals' },
];

export default function EditProjectDialog({
  open,
  onOpenChange,
  project,
  onSuccess,
}: EditProjectDialogProps) {
  const { language } = useLanguage();
  const { updateProject } = useProjects();

  const [formData, setFormData] = useState({
    name: project.name,
    description: project.description || '',
    location: project.location || null,
    start_date: new Date(project.start_date),
    end_date: new Date(project.end_date),
    budget: project.budget?.toString() || '',
    currency: project.currency || 'USD',
    donor: project.donor || '',
    sdgs: project.sdgs || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when project changes
  useEffect(() => {
    setFormData({
      name: project.name,
      description: project.description || '',
      location: project.location || null,
      start_date: new Date(project.start_date),
      end_date: new Date(project.end_date),
      budget: project.budget?.toString() || '',
      currency: project.currency || 'USD',
      donor: project.donor || '',
      sdgs: project.sdgs || [],
    });
    setErrors({});
  }, [project, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = language === 'en' ? 'Project name is required' : 'اسم المشروع مطلوب';
    }

    if (formData.start_date >= formData.end_date) {
      newErrors.end_date = language === 'en' 
        ? 'End date must be after start date' 
        : 'يجب أن يكون تاريخ الانتهاء بعد تاريخ البداية';
    }

    if (formData.budget && isNaN(Number(formData.budget))) {
      newErrors.budget = language === 'en' ? 'Budget must be a number' : 'يجب أن تكون الميزانية رقمًا';
    }

    if (formData.budget && Number(formData.budget) < 0) {
      newErrors.budget = language === 'en' ? 'Budget must be positive' : 'يجب أن تكون الميزانية موجبة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error(language === 'en' ? 'Please fix the errors' : 'يرجى إصلاح الأخطاء');
      return;
    }

    setIsSubmitting(true);

    try {
      await updateProject.mutateAsync({
        id: project.id,
        name: formData.name,
        description: formData.description || null,
        location: formData.location,
        start_date: format(formData.start_date, 'yyyy-MM-dd'),
        end_date: format(formData.end_date, 'yyyy-MM-dd'),
        budget: formData.budget ? Number(formData.budget) : null,
        currency: formData.currency,
        donor: formData.donor || null,
        sdgs: formData.sdgs.length > 0 ? formData.sdgs : null,
      });

      toast.success(language === 'en' ? 'Project updated successfully!' : 'تم تحديث المشروع بنجاح!');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error(language === 'en' ? 'Failed to update project' : 'فشل تحديث المشروع');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSdgToggle = (sdgId: number) => {
    setFormData(prev => ({
      ...prev,
      sdgs: prev.sdgs.includes(sdgId)
        ? prev.sdgs.filter(id => id !== sdgId)
        : [...prev.sdgs, sdgId],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Edit Project' : 'تعديل المشروع'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Update the project details below.'
              : 'قم بتحديث تفاصيل المشروع أدناه.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              {language === 'en' ? 'Project Name' : 'اسم المشروع'} *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={language === 'en' ? 'Enter project name' : 'أدخل اسم المشروع'}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              {language === 'en' ? 'Description' : 'الوصف'}
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={language === 'en' ? 'Enter project description' : 'أدخل وصف المشروع'}
              rows={4}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Project Locations (MENA Region)' : 'مواقع المشروع (منطقة الشرق الأوسط وشمال أفريقيا)'}</Label>
            <MENAMultiLocationSelector
              value={formData.location as MENALocation | null}
              onChange={(location) => setFormData({ ...formData, location })}
            >
              <Button variant="outline" className="w-full justify-start" type="button">
                <MapPin className="mr-2 h-4 w-4" />
                {formData.location && (formData.location as any).regions?.length > 0
                  ? (() => {
                      const loc = formData.location as any;
                      const countryName = language === 'en' ? loc.country : loc.countryAr;
                      const regs = loc.regions;
                      const names = regs.map((r: any) => language === 'en' ? r.region : r.regionAr);
                      if (names.length <= 2) return `${countryName}: ${names.join(', ')}`;
                      return language === 'en' 
                        ? `${countryName}: ${names[0]}, ${names[1]} (+${names.length - 2} more)`
                        : `${countryName}: ${names[0]}, ${names[1]} (+${names.length - 2} أخرى)`;
                    })()
                  : (language === 'en' ? 'Select locations' : 'اختر المواقع')
                }
              </Button>
            </MENAMultiLocationSelector>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{language === 'en' ? 'Start Date' : 'تاريخ البدء'} *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.start_date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.start_date ? (
                      format(formData.start_date, 'PPP')
                    ) : (
                      <span>{language === 'en' ? 'Pick a date' : 'اختر التاريخ'}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.start_date}
                    onSelect={(date) => date && setFormData({ ...formData, start_date: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>{language === 'en' ? 'End Date' : 'تاريخ الانتهاء'} *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.end_date && 'text-muted-foreground',
                      errors.end_date && 'border-red-500'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.end_date ? (
                      format(formData.end_date, 'PPP')
                    ) : (
                      <span>{language === 'en' ? 'Pick a date' : 'اختر التاريخ'}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.end_date}
                    onSelect={(date) => date && setFormData({ ...formData, end_date: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
              {errors.end_date && <p className="text-sm text-red-500">{errors.end_date}</p>}
            </div>
          </div>

          {/* Budget and Currency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="budget">{language === 'en' ? 'Budget' : 'الميزانية'}</Label>
              <Input
                id="budget"
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder={language === 'en' ? 'Enter budget amount' : 'أدخل مبلغ الميزانية'}
                className={errors.budget ? 'border-red-500' : ''}
              />
              {errors.budget && <p className="text-sm text-red-500">{errors.budget}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">{language === 'en' ? 'Currency' : 'العملة'}</Label>
              <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'en' ? 'Select currency' : 'اختر العملة'} />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Donor */}
          <div className="space-y-2">
            <Label htmlFor="donor">{language === 'en' ? 'Donor/Funder' : 'المانح/الممول'}</Label>
            <Input
              id="donor"
              value={formData.donor}
              onChange={(e) => setFormData({ ...formData, donor: e.target.value })}
              placeholder={language === 'en' ? 'Enter donor name' : 'أدخل اسم المانح'}
            />
          </div>

          {/* SDGs */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Sustainable Development Goals' : 'أهداف التنمية المستدامة'}</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-md p-4">
              {sdgOptions.map((sdg) => (
                <div key={sdg.id} className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Checkbox
                    id={`sdg-${sdg.id}`}
                    checked={formData.sdgs.includes(sdg.id)}
                    onCheckedChange={() => handleSdgToggle(sdg.id)}
                  />
                  <label
                    htmlFor={`sdg-${sdg.id}`}
                    className="text-sm cursor-pointer"
                  >
                    {sdg.id}. {sdg.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {language === 'en' ? 'Save Changes' : 'حفظ التغييرات'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
