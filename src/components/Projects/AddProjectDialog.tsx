import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useProjects } from '@/hooks/useProjects';
import { supabase } from '@/integrations/supabase/client';
import { Plus, CalendarIcon, Upload, X, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import MENAMultiLocationSelector, { MENALocation } from './MENAMultiLocationSelector';

interface ProjectFormData {
  name: string;
  description: string;
  location: MENALocation | null;
  startDate: Date | null;
  endDate: Date | null;
  budget: string;
  currency: string;
  donor: string;
  sdgs: string[];
}

const currencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'EGP', name: 'Egyptian Pound' },
  { code: 'JOD', name: 'Jordanian Dinar' },
];

const sdgOptions = [
  { id: '1', name: 'No Poverty', nameAr: 'القضاء على الفقر' },
  { id: '2', name: 'Zero Hunger', nameAr: 'القضاء التام على الجوع' },
  { id: '3', name: 'Good Health and Well-being', nameAr: 'الصحة الجيدة والرفاه' },
  { id: '4', name: 'Quality Education', nameAr: 'التعليم الجيد' },
  { id: '5', name: 'Gender Equality', nameAr: 'المساواة بين الجنسين' },
  { id: '6', name: 'Clean Water and Sanitation', nameAr: 'المياه النظيفة والنظافة الصحية' },
  { id: '7', name: 'Affordable and Clean Energy', nameAr: 'طاقة نظيفة وبأسعار معقولة' },
  { id: '8', name: 'Decent Work and Economic Growth', nameAr: 'العمل اللائق ونمو الاقتصاد' },
  { id: '9', name: 'Industry, Innovation and Infrastructure', nameAr: 'الصناعة والابتكار والهياكل الأساسية' },
  { id: '10', name: 'Reduced Inequalities', nameAr: 'الحد من أوجه عدم المساواة' },
  { id: '11', name: 'Sustainable Cities and Communities', nameAr: 'مدن ومجتمعات محلية مستدامة' },
  { id: '12', name: 'Responsible Consumption and Production', nameAr: 'الاستهلاك والإنتاج المسؤولان' },
  { id: '13', name: 'Climate Action', nameAr: 'العمل المناخي' },
  { id: '14', name: 'Life Below Water', nameAr: 'الحياة تحت الماء' },
  { id: '15', name: 'Life on Land', nameAr: 'الحياة في البر' },
  { id: '16', name: 'Peace, Justice and Strong Institutions', nameAr: 'السلام والعدل والمؤسسات القوية' },
  { id: '17', name: 'Partnerships for the Goals', nameAr: 'عقد الشراكات لتحقيق الأهداف' },
];

interface AddProjectDialogProps {
  children: React.ReactNode;
}

export default function AddProjectDialog({ children }: AddProjectDialogProps) {
  const { language } = useLanguage();
  const { createProject } = useProjects();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    description: '',
    location: null,
    startDate: null,
    endDate: null,
    budget: '',
    currency: 'USD',
    donor: '',
    sdgs: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = language === 'en' ? 'Project name is required' : 'اسم المشروع مطلوب';
    }

    if (!formData.location || !formData.location.country || formData.location.regions.length === 0) {
      newErrors.location = language === 'en' ? 'At least one location is required' : 'الموقع مطلوب (منطقة واحدة على الأقل)';
    } else {
      // Validate that each region has at least one district
      const regWithoutDistricts = formData.location.regions.find(r => r.districts.length === 0);
      if (regWithoutDistricts) {
        newErrors.location = language === 'en' 
          ? `Please select at least one district for ${regWithoutDistricts.region}` 
          : `يرجى اختيار حي واحد على الأقل لـ ${regWithoutDistricts.regionAr}`;
      }
    }

    if (!formData.startDate) {
      newErrors.startDate = language === 'en' ? 'Start date is required' : 'تاريخ البداية مطلوب';
    }

    if (!formData.endDate) {
      newErrors.endDate = language === 'en' ? 'End date is required' : 'تاريخ النهاية مطلوب';
    }

    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      newErrors.endDate = language === 'en' ? 'End date must be after start date' : 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية';
    }

    if (!formData.budget.trim()) {
      newErrors.budget = language === 'en' ? 'Budget is required' : 'الميزانية مطلوبة';
    } else if (isNaN(Number(formData.budget)) || Number(formData.budget) <= 0) {
      newErrors.budget = language === 'en' ? 'Please enter a valid budget amount' : 'يرجى إدخال مبلغ ميزانية صحيح';
    }

    if (!formData.donor.trim()) {
      newErrors.donor = language === 'en' ? 'Donor is required' : 'المانح مطلوب';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async (projectId: string) => {
    const uploadPromises = uploadedFiles.map(async (file) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${projectId}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('project-documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Record in project_documents table
      const { error: dbError } = await supabase
        .from('project_documents')
        .insert({
          project_id: projectId,
          file_name: file.name,
          file_path: fileName,
          file_size: file.size,
          uploaded_by: (await supabase.auth.getUser()).data.user?.id
        });

      if (dbError) throw dbError;
    });

    await Promise.all(uploadPromises);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        throw new Error('User not authenticated');
      }

      // Insert project
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          name: formData.name,
          description: formData.description || null,
          location: formData.location as any,
          start_date: formData.startDate!.toISOString().split('T')[0],
          end_date: formData.endDate!.toISOString().split('T')[0],
          budget: Number(formData.budget),
          currency: formData.currency,
          donor: formData.donor,
          sdgs: formData.sdgs.map(Number),
          created_by: user.user.id
        })
        .select()
        .single();

      if (projectError) throw projectError;

      // Upload files if any
      if (uploadedFiles.length > 0) {
        await uploadFiles(project.id);
      }

      toast({
        title: language === 'en' ? 'Success' : 'نجح',
        description: language === 'en' ? 'Project created successfully!' : 'تم إنشاء المشروع بنجاح!',
      });

      setOpen(false);
      navigate(`/project/${project.id}`);
    } catch (error) {
      console.error('Error creating project:', error);
      toast({
        title: language === 'en' ? 'Error' : 'خطأ',
        description: language === 'en' ? 'Failed to create project' : 'فشل في إنشاء المشروع',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      description: '',
      location: null,
      startDate: null,
      endDate: null,
      budget: '',
      currency: 'USD',
      donor: '',
      sdgs: []
    });
    setUploadedFiles([]);
    setErrors({});
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {language === 'en' ? 'Add New Project' : 'إضافة مشروع جديد'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Project Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                {language === 'en' ? 'Project Name' : 'اسم المشروع'} *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder={language === 'en' ? 'Enter project name' : 'أدخل اسم المشروع'}
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>

            {/* Donor */}
            <div className="space-y-2">
              <Label htmlFor="donor" className="text-sm font-medium">
                {language === 'en' ? 'Donor' : 'المانح'} *
              </Label>
              <Input
                id="donor"
                value={formData.donor}
                onChange={(e) => setFormData(prev => ({ ...prev, donor: e.target.value }))}
                placeholder={language === 'en' ? 'Enter donor name' : 'أدخل اسم المانح'}
                className={errors.donor ? 'border-destructive' : ''}
              />
              {errors.donor && <p className="text-sm text-destructive">{errors.donor}</p>}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              {language === 'en' ? 'Description' : 'الوصف'}
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder={language === 'en' ? 'Enter project description' : 'أدخل وصف المشروع'}
              rows={3}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {language === 'en' ? 'Project Locations (MENA Region)' : 'مواقع المشروع (منطقة الشرق الأوسط وشمال أفريقيا)'} *
            </Label>
            <MENAMultiLocationSelector 
              value={formData.location} 
              onChange={(location) => setFormData(prev => ({ ...prev, location }))}
            >
              <Card className={`cursor-pointer transition-colors hover:bg-accent ${errors.location ? 'border-destructive' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {formData.location && formData.location.regions.length > 0
                        ? (() => {
                            const countryName = language === 'en' ? formData.location.country : formData.location.countryAr;
                            const regs = formData.location.regions;
                            const names = regs.map(r => language === 'en' ? r.region : r.regionAr);
                            if (names.length <= 2) return `${countryName}: ${names.join(', ')}`;
                            return language === 'en' 
                              ? `${countryName}: ${names[0]}, ${names[1]} (+${names.length - 2} more)`
                              : `${countryName}: ${names[0]}, ${names[1]} (+${names.length - 2} أخرى)`;
                          })()
                        : (language === 'en' ? 'Click to select locations' : 'انقر لتحديد المواقع')
                      }
                    </span>
                  </div>
                </CardContent>
              </Card>
            </MENAMultiLocationSelector>
            {errors.location && <p className="text-sm text-destructive">{errors.location}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Start Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'Start Date' : 'تاريخ البداية'} *
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.startDate && "text-muted-foreground",
                      errors.startDate && "border-destructive"
                    )}
                  >
                    <CalendarIcon className="h-4 w-4" />
                    {formData.startDate ? format(formData.startDate, "PPP") : 
                      (language === 'en' ? 'Pick a date' : 'اختر تاريخ')
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.startDate || undefined}
                    onSelect={(date) => setFormData(prev => ({ ...prev, startDate: date || null }))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
              {errors.startDate && <p className="text-sm text-destructive">{errors.startDate}</p>}
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'End Date' : 'تاريخ النهاية'} *
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.endDate && "text-muted-foreground",
                      errors.endDate && "border-destructive"
                    )}
                  >
                    <CalendarIcon className="h-4 w-4" />
                    {formData.endDate ? format(formData.endDate, "PPP") : 
                      (language === 'en' ? 'Pick a date' : 'اختر تاريخ')
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.endDate || undefined}
                    onSelect={(date) => setFormData(prev => ({ ...prev, endDate: date || null }))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
              {errors.endDate && <p className="text-sm text-destructive">{errors.endDate}</p>}
            </div>

            {/* Budget */}
            <div className="space-y-2">
              <Label htmlFor="budget" className="text-sm font-medium">
                {language === 'en' ? 'Budget' : 'الميزانية'} *
              </Label>
              <Input
                id="budget"
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                placeholder="0.00"
                className={errors.budget ? 'border-destructive' : ''}
              />
              {errors.budget && <p className="text-sm text-destructive">{errors.budget}</p>}
            </div>

            {/* Currency */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'Currency' : 'العملة'}
              </Label>
              <Select value={formData.currency} onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* SDGs */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">
              {language === 'en' ? 'Sustainable Development Goals (SDGs)' : 'أهداف التنمية المستدامة'}
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-40 overflow-y-auto border rounded-md p-3">
              {sdgOptions.map((sdg) => (
                <div key={sdg.id} className="flex items-start space-x-2 space-x-reverse">
                  <Checkbox
                    id={`sdg-${sdg.id}`}
                    checked={formData.sdgs.includes(sdg.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setFormData(prev => ({ ...prev, sdgs: [...prev.sdgs, sdg.id] }));
                      } else {
                        setFormData(prev => ({ ...prev, sdgs: prev.sdgs.filter(id => id !== sdg.id) }));
                      }
                    }}
                  />
                  <Label 
                    htmlFor={`sdg-${sdg.id}`} 
                    className="text-sm cursor-pointer leading-tight"
                  >
                    SDG {sdg.id}: {language === 'en' ? sdg.name : sdg.nameAr}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">
              {language === 'en' ? 'Project Documents (Optional)' : 'وثائق المشروع (اختياري)'}
            </Label>
            
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center space-y-2"
              >
                <Upload className="h-8 w-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? 'Click to upload documents or drag and drop' 
                    : 'انقر لرفع الوثائق أو اسحب وأفلت'
                  }
                </span>
                <span className="text-xs text-muted-foreground">
                  {language === 'en' 
                    ? 'PDF, DOC, XLS, PPT files supported' 
                    : 'ملفات PDF، DOC، XLS، PPT مدعومة'
                  }
                </span>
              </label>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  {language === 'en' ? 'Uploaded Files' : 'الملفات المرفوعة'}
                </Label>
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm truncate">{file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 space-x-reverse pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="min-w-32"
            >
              {isLoading 
                ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...')
                : (language === 'en' ? 'Save Project' : 'حفظ المشروع')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}