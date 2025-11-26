import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, MapPin, Users, Search, X, Upload } from 'lucide-react';
import { useBeneficiaries } from '@/hooks/useBeneficiaries';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import BulkUploadBeneficiariesDialog from './BulkUploadBeneficiariesDialog';

interface ProjectBeneficiariesProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

// UN SDGs list
const UN_SDGS = [
  'SDG 1: No Poverty',
  'SDG 2: Zero Hunger', 
  'SDG 3: Good Health and Well-being',
  'SDG 4: Quality Education',
  'SDG 5: Gender Equality',
  'SDG 6: Clean Water and Sanitation',
  'SDG 7: Affordable and Clean Energy',
  'SDG 8: Decent Work and Economic Growth',
  'SDG 9: Industry, Innovation and Infrastructure',
  'SDG 10: Reduced Inequalities',
  'SDG 11: Sustainable Cities and Communities',
  'SDG 12: Responsible Consumption and Production',
  'SDG 13: Climate Action',
  'SDG 14: Life Below Water',
  'SDG 15: Life on Land',
  'SDG 16: Peace, Justice and Strong Institutions',
  'SDG 17: Partnerships for the Goals'
];

// Categories for beneficiaries
const BENEFICIARY_CATEGORIES = [
  'Youth',
  'Women',
  'Children', 
  'Elderly',
  'Farmers',
  'Refugees',
  'Displaced Persons',
  'Students',
  'Entrepreneurs',
  'Vulnerable Groups',
  'Rural Communities',
  'Urban Communities',
  'Other'
];

// Form validation schema
const beneficiarySchema = z.object({
  group_name: z.string().min(1, 'Group name is required'),
  description: z.string().optional(),
  count: z.number().int().min(0, 'Count must be a positive number'),
  location: z.string().min(1, 'Location is required'),
  category: z.string().optional(),
  sdgs: z.array(z.string()).optional(),
});

type BeneficiaryFormData = z.infer<typeof beneficiarySchema>;


export default function ProjectBeneficiaries({ project }: ProjectBeneficiariesProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  
  const { beneficiaries, isLoading, createBeneficiary, updateBeneficiary, deleteBeneficiary } = useBeneficiaries(project.id);
  
  const form = useForm<BeneficiaryFormData>({
    resolver: zodResolver(beneficiarySchema),
    defaultValues: {
      group_name: '',
      description: '',
      count: 0,
      location: '',
      category: '',
      sdgs: [],
    },
  });

  const filteredBeneficiaries = beneficiaries.filter(b =>
    b.group_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBeneficiaries = beneficiaries.reduce((sum, b) => sum + (b.count || 0), 0);

  const handleAdd = () => {
    form.reset();
    setSelectedId(null);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (beneficiary: any) => {
    form.reset({
      group_name: beneficiary.group_name || '',
      description: beneficiary.description || '',
      count: beneficiary.count || 0,
      location: beneficiary.location || '',
      category: beneficiary.category || '',
      sdgs: beneficiary.sdgs || [],
    });
    setSelectedId(beneficiary.id);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBeneficiary.mutateAsync(id);
      toast({
        title: language === 'en' ? 'Success' : 'نجح',
        description: language === 'en' ? 'Beneficiary group deleted successfully' : 'تم حذف مجموعة المستفيدين بنجاح',
      });
    } catch (error) {
      toast({
        title: language === 'en' ? 'Error' : 'خطأ',
        description: language === 'en' ? 'Failed to delete beneficiary group' : 'فشل في حذف مجموعة المستفيدين',
        variant: 'destructive',
      });
    }
  };

  const onSubmit = async (data: BeneficiaryFormData) => {
    try {
      // Validate required fields
      if (!data.group_name?.trim()) {
        toast({
          title: language === 'en' ? 'Validation Error' : 'خطأ في التحقق',
          description: language === 'en' ? 'Group name is required' : 'اسم المجموعة مطلوب',
          variant: 'destructive',
        });
        return;
      }

      if (!data.location?.trim()) {
        toast({
          title: language === 'en' ? 'Validation Error' : 'خطأ في التحقق',
          description: language === 'en' ? 'Location is required' : 'الموقع مطلوب',
          variant: 'destructive',
        });
        return;
      }

      if (!data.count || data.count < 1) {
        toast({
          title: language === 'en' ? 'Validation Error' : 'خطأ في التحقق',
          description: language === 'en' ? 'Count must be at least 1' : 'العدد يجب أن يكون 1 على الأقل',
          variant: 'destructive',
        });
        return;
      }

      const beneficiaryData = {
        group_name: data.group_name.trim(),
        description: data.description?.trim() || null,
        count: data.count,
        location: data.location.trim(),
        category: data.category || null,
        sdgs: data.sdgs || [],
      };

      if (isEditing && selectedId) {
        await updateBeneficiary.mutateAsync({ id: selectedId, ...beneficiaryData });
        toast({
          title: language === 'en' ? 'Success' : 'نجح',
          description: language === 'en' ? 'Beneficiary group updated successfully' : 'تم تحديث مجموعة المستفيدين بنجاح',
        });
      } else {
        await createBeneficiary.mutateAsync(beneficiaryData);
        toast({
          title: language === 'en' ? 'Success' : 'نجح',
          description: language === 'en' ? 'Beneficiary group added successfully' : 'تم إضافة مجموعة المستفيدين بنجاح',
        });
      }
      setIsDialogOpen(false);
      form.reset();
    } catch (error: any) {
      console.error('Beneficiary save error:', error);
      
      let errorMessage = language === 'en' ? 'Failed to save beneficiary group' : 'فشل في حفظ مجموعة المستفيدين';
      
      // Handle specific error cases
      if (error?.message?.includes('invalid input syntax for type uuid')) {
        errorMessage = language === 'en' 
          ? 'Invalid project ID. Please refresh the page and try again.' 
          : 'معرف المشروع غير صحيح. يرجى تحديث الصفحة والمحاولة مرة أخرى.';
      } else if (error?.message?.includes('violates foreign key constraint')) {
        errorMessage = language === 'en' 
          ? 'Project not found. Please return to projects page.' 
          : 'المشروع غير موجود. يرجى العودة إلى صفحة المشاريع.';
      } else if (error?.message?.includes('duplicate key')) {
        errorMessage = language === 'en' 
          ? 'A beneficiary group with this name already exists.' 
          : 'مجموعة المستفيدين بهذا الاسم موجودة بالفعل.';
      }

      toast({
        title: language === 'en' ? 'Error' : 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Beneficiaries' : 'إجمالي المستفيدين'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBeneficiaries.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Across all groups' : 'عبر جميع المجموعات'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Beneficiary Groups' : 'مجموعات المستفيدين'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{beneficiaries.length}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active groups' : 'مجموعات نشطة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Locations' : 'المواقع'}
            </CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(beneficiaries.map(b => b.location)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Unique locations' : 'مواقع فريدة'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={language === 'en' ? 'Search beneficiaries...' : 'البحث في المستفيدين...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsBulkUploadOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Bulk Upload' : 'تحميل بالجملة'}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Add Group' : 'إضافة مجموعة'}
          </Button>
        </div>
      </div>

      {/* Beneficiaries Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Beneficiary Groups' : 'مجموعات المستفيدين'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Group Name' : 'اسم المجموعة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Description' : 'الوصف'}</TableHead>
                  <TableHead>{language === 'en' ? 'Count' : 'العدد'}</TableHead>
                  <TableHead>{language === 'en' ? 'Location' : 'الموقع'}</TableHead>
                  <TableHead>{language === 'en' ? 'Category' : 'الفئة'}</TableHead>
                  <TableHead>{language === 'en' ? 'SDGs' : 'أهداف التنمية المستدامة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4">
                      {language === 'en' ? 'Loading...' : 'جاري التحميل...'}
                    </TableCell>
                  </TableRow>
                ) : filteredBeneficiaries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                      {language === 'en' ? 'No beneficiary groups found' : 'لم يتم العثور على مجموعات مستفيدين'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBeneficiaries.map((beneficiary) => (
                    <TableRow key={beneficiary.id}>
                      <TableCell className="font-medium">{beneficiary.group_name}</TableCell>
                      <TableCell className="max-w-xs truncate" title={beneficiary.description || ''}>
                        {beneficiary.description || '-'}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {(beneficiary.count || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>{beneficiary.location || '-'}</TableCell>
                      <TableCell>
                        {beneficiary.category ? (
                          <Badge variant="secondary">{beneficiary.category}</Badge>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {beneficiary.sdgs && beneficiary.sdgs.length > 0 ? (
                            beneficiary.sdgs.slice(0, 2).map((sdg, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {sdg.split(':')[0]}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                          {beneficiary.sdgs && beneficiary.sdgs.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{beneficiary.sdgs.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(beneficiary)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(beneficiary.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing 
                ? (language === 'en' ? 'Edit Beneficiary Group' : 'تعديل مجموعة المستفيدين')
                : (language === 'en' ? 'Add Beneficiary Group' : 'إضافة مجموعة المستفيدين')
              }
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Enter the details for this beneficiary group.'
                : 'أدخل تفاصيل هذه المجموعة من المستفيدين.'
              }
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="group_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="required">
                        {language === 'en' ? 'Group Name' : 'اسم المجموعة'}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={language === 'en' ? 'Enter group name' : 'أدخل اسم المجموعة'}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="count"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="required">
                        {language === 'en' ? 'Number of Beneficiaries' : 'عدد المستفيدين'}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min="0"
                          placeholder={language === 'en' ? 'Enter count' : 'أدخل العدد'}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="required">
                        {language === 'en' ? 'Location' : 'الموقع'}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={language === 'en' ? 'Geographic location' : 'الموقع الجغرافي'}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {language === 'en' ? 'Category/Type' : 'الفئة/النوع'}
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={language === 'en' ? 'Select category' : 'اختر الفئة'} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BENEFICIARY_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Description' : 'الوصف'}
                    </FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={language === 'en' ? 'Describe this beneficiary group' : 'وصف مجموعة المستفيدين'}
                        className="min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="sdgs"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {language === 'en' ? 'Linked SDGs' : 'أهداف التنمية المستدامة المرتبطة'}
                    </FormLabel>
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {field.value?.map((sdg, index) => (
                          <Badge key={index} variant="secondary" className="gap-1">
                            {sdg.split(':')[0]}
                            <button
                              type="button"
                              onClick={() => {
                                const newSdgs = field.value?.filter((_, i) => i !== index) || [];
                                field.onChange(newSdgs);
                              }}
                              className="ml-1 hover:bg-destructive hover:text-destructive-foreground rounded-full"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <Select
                        onValueChange={(value) => {
                          const currentSdgs = field.value || [];
                          if (!currentSdgs.includes(value)) {
                            field.onChange([...currentSdgs, value]);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'en' ? 'Add SDG' : 'أضف هدف تنمية'} />
                        </SelectTrigger>
                        <SelectContent>
                          {UN_SDGS.filter(sdg => !field.value?.includes(sdg)).map((sdg) => (
                            <SelectItem key={sdg} value={sdg}>
                              {sdg}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  {language === 'en' ? 'Cancel' : 'إلغاء'}
                </Button>
                <Button 
                  type="submit"
                  disabled={createBeneficiary.isPending || updateBeneficiary.isPending}
                >
                  {createBeneficiary.isPending || updateBeneficiary.isPending
                    ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...')
                    : (language === 'en' ? 'Save' : 'حفظ')
                  }
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Bulk Upload Dialog */}
      <BulkUploadBeneficiariesDialog
        open={isBulkUploadOpen}
        onOpenChange={setIsBulkUploadOpen}
        onUpload={async (beneficiaries) => {
          for (const beneficiary of beneficiaries) {
            await createBeneficiary.mutateAsync(beneficiary);
          }
        }}
      />
    </div>
  );
}