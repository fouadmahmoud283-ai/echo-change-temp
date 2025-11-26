import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import type { Database } from '@/integrations/supabase/types';

type BeneficiaryInsert = Database['public']['Tables']['beneficiaries']['Insert'];

interface BulkUploadBeneficiariesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (beneficiaries: Omit<BeneficiaryInsert, 'project_id'>[]) => Promise<void>;
}

interface ParsedBeneficiary {
  group_name: string;
  description?: string;
  count: number;
  location: string;
  category?: string;
  sdgs?: string[];
  selected: boolean;
  errors: string[];
}

export default function BulkUploadBeneficiariesDialog({
  open,
  onOpenChange,
  onUpload
}: BulkUploadBeneficiariesDialogProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parsedData, setParsedData] = useState<ParsedBeneficiary[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDownloadTemplate = () => {
    const template = [
      {
        'Group Name': 'Rural Women Farmers',
        'Description': 'Women farmers in rural areas receiving agricultural training',
        'Count': 150,
        'Location': 'Aswan Governorate',
        'Category': 'Women',
        'SDGs': 'SDG 1: No Poverty, SDG 2: Zero Hunger, SDG 5: Gender Equality'
      },
      {
        'Group Name': 'Youth Entrepreneurs',
        'Description': 'Young entrepreneurs receiving business development support',
        'Count': 75,
        'Location': 'Cairo',
        'Category': 'Youth',
        'SDGs': 'SDG 8: Decent Work and Economic Growth'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Beneficiaries Template');
    XLSX.writeFile(wb, 'beneficiaries_template.xlsx');

    toast({
      title: language === 'en' ? 'Template downloaded' : 'تم تنزيل القالب',
      description: language === 'en'
        ? 'Fill in the template and upload it back'
        : 'قم بملء القالب وتحميله مرة أخرى'
    });
  };

  const validateBeneficiary = (row: any): { beneficiary: ParsedBeneficiary; isValid: boolean } => {
    const errors: string[] = [];

    // Required fields validation
    if (!row['Group Name']) {
      errors.push(language === 'en' ? 'Group name is required' : 'اسم المجموعة مطلوب');
    }

    if (!row['Location']) {
      errors.push(language === 'en' ? 'Location is required' : 'الموقع مطلوب');
    }

    const count = Number(row['Count']);
    if (!row['Count'] || isNaN(count) || count < 1) {
      errors.push(language === 'en' ? 'Valid count (≥1) is required' : 'العدد الصحيح (≥1) مطلوب');
    }

    // Parse SDGs from comma-separated string
    let sdgs: string[] = [];
    if (row['SDGs']) {
      sdgs = String(row['SDGs'])
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);
    }

    const beneficiary: ParsedBeneficiary = {
      group_name: row['Group Name'] || '',
      description: row['Description'] || undefined,
      count: count || 0,
      location: row['Location'] || '',
      category: row['Category'] || undefined,
      sdgs: sdgs.length > 0 ? sdgs : undefined,
      selected: errors.length === 0,
      errors
    };

    return { beneficiary, isValid: errors.length === 0 };
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          toast({
            title: language === 'en' ? 'Empty file' : 'ملف فارغ',
            description: language === 'en'
              ? 'The uploaded file contains no data'
              : 'الملف المحمل لا يحتوي على بيانات',
            variant: 'destructive'
          });
          return;
        }

        if (jsonData.length > 1000) {
          toast({
            title: language === 'en' ? 'Too many beneficiaries' : 'عدد كبير جدًا من المستفيدين',
            description: language === 'en'
              ? 'Maximum 1,000 beneficiary groups per upload'
              : 'الحد الأقصى 1000 مجموعة مستفيدين لكل عملية تحميل',
            variant: 'destructive'
          });
          return;
        }

        const parsed = jsonData.map(row => validateBeneficiary(row).beneficiary);
        setParsedData(parsed);
        setStep(2);

        const validCount = parsed.filter(b => b.errors.length === 0).length;
        const invalidCount = parsed.length - validCount;

        toast({
          title: language === 'en' ? 'File parsed successfully' : 'تم تحليل الملف بنجاح',
          description: language === 'en'
            ? `${validCount} valid, ${invalidCount} with errors`
            : `${validCount} صحيحة، ${invalidCount} بها أخطاء`
        });
      } catch (error) {
        toast({
          title: language === 'en' ? 'Upload failed' : 'فشل التحميل',
          description: language === 'en'
            ? 'Could not parse the file. Please check the format.'
            : 'تعذر تحليل الملف. يرجى التحقق من التنسيق.',
          variant: 'destructive'
        });
      }
    };

    reader.readAsArrayBuffer(file);
    event.target.value = '';
  };

  const toggleBeneficiary = (index: number) => {
    setParsedData(prev => prev.map((item, i) =>
      i === index ? { ...item, selected: !item.selected } : item
    ));
  };

  const handleConfirmUpload = async () => {
    const selectedBeneficiaries = parsedData
      .filter(item => item.selected && item.errors.length === 0)
      .map(({ selected, errors, ...beneficiary }) => beneficiary);

    if (selectedBeneficiaries.length === 0) {
      toast({
        title: language === 'en' ? 'No beneficiaries selected' : 'لم يتم تحديد مستفيدين',
        description: language === 'en'
          ? 'Please select at least one valid beneficiary group'
          : 'يرجى تحديد مجموعة مستفيدين صحيحة واحدة على الأقل',
        variant: 'destructive'
      });
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(selectedBeneficiaries);
      setStep(3);
    } catch (error) {
      toast({
        title: language === 'en' ? 'Upload failed' : 'فشل التحميل',
        description: language === 'en'
          ? 'Failed to save beneficiaries. Please try again.'
          : 'فشل حفظ المستفيدين. يرجى المحاولة مرة أخرى.',
        variant: 'destructive'
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setParsedData([]);
    onOpenChange(false);
  };

  const validCount = parsedData.filter(b => b.errors.length === 0 && b.selected).length;
  const errorCount = parsedData.filter(b => b.errors.length > 0).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Bulk Upload Beneficiaries' : 'تحميل المستفيدين بالجملة'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Upload multiple beneficiary groups at once from Excel or CSV file'
              : 'تحميل عدة مجموعات مستفيدين دفعة واحدة من ملف Excel أو CSV'}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Upload Instructions */}
        {step === 1 && (
          <div className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {language === 'en'
                  ? 'Follow these steps to upload beneficiary groups in bulk:'
                  : 'اتبع هذه الخطوات لتحميل مجموعات المستفيدين بالجملة:'}
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  1
                </div>
                <div className="flex-1">
                  <p className="font-medium">
                    {language === 'en' ? 'Download template' : 'تنزيل القالب'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en'
                      ? 'Download the Excel template with sample data'
                      : 'قم بتنزيل قالب Excel مع بيانات نموذجية'}
                  </p>
                  <Button variant="outline" onClick={handleDownloadTemplate} className="mt-2">
                    <Download className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'Download Template' : 'تنزيل القالب'}
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  2
                </div>
                <div className="flex-1">
                  <p className="font-medium">
                    {language === 'en' ? 'Fill in beneficiary groups' : 'املأ مجموعات المستفيدين'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en'
                      ? 'Add your beneficiary data following the template format'
                      : 'أضف بيانات المستفيدين الخاصة بك باتباع تنسيق القالب'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  3
                </div>
                <div className="flex-1">
                  <p className="font-medium">
                    {language === 'en' ? 'Upload file' : 'تحميل الملف'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en'
                      ? 'Upload the completed Excel or CSV file'
                      : 'قم بتحميل ملف Excel أو CSV المكتمل'}
                  </p>
                  <div className="mt-2">
                    <Input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileUpload}
                      className="cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {language === 'en'
                        ? 'Supports: .xlsx, .xls, .csv (max 1,000 rows)'
                        : 'يدعم: .xlsx، .xls، .csv (الحد الأقصى 1000 صف)'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Preview and Edit */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">
                  {language === 'en' ? 'Review Beneficiary Groups' : 'مراجعة مجموعات المستفيدين'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'en'
                    ? `${validCount} selected, ${errorCount} with errors`
                    : `${validCount} محددة، ${errorCount} بها أخطاء`}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  {language === 'en' ? 'Back' : 'رجوع'}
                </Button>
                <Button
                  onClick={handleConfirmUpload}
                  disabled={validCount === 0 || isUploading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {isUploading
                    ? (language === 'en' ? 'Uploading...' : 'جاري التحميل...')
                    : (language === 'en' ? `Upload ${validCount} Groups` : `تحميل ${validCount} مجموعة`)}
                </Button>
              </div>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Group Name' : 'اسم المجموعة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Count' : 'العدد'}</TableHead>
                    <TableHead>{language === 'en' ? 'Location' : 'الموقع'}</TableHead>
                    <TableHead>{language === 'en' ? 'Category' : 'الفئة'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((beneficiary, index) => (
                    <TableRow key={index} className={beneficiary.errors.length > 0 ? 'bg-destructive/5' : ''}>
                      <TableCell>
                        <Checkbox
                          checked={beneficiary.selected}
                          onCheckedChange={() => toggleBeneficiary(index)}
                          disabled={beneficiary.errors.length > 0}
                        />
                      </TableCell>
                      <TableCell>
                        {beneficiary.errors.length === 0 ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {language === 'en' ? 'Valid' : 'صحيح'}
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            {language === 'en' ? 'Error' : 'خطأ'}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{beneficiary.group_name || '-'}</div>
                          {beneficiary.errors.length > 0 && (
                            <div className="text-xs text-destructive mt-1">
                              {beneficiary.errors.join(', ')}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {beneficiary.count?.toLocaleString() || '-'}
                      </TableCell>
                      <TableCell>{beneficiary.location || '-'}</TableCell>
                      <TableCell>
                        {beneficiary.category ? (
                          <Badge variant="secondary">{beneficiary.category}</Badge>
                        ) : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div className="space-y-6 py-8 text-center">
            <div className="flex justify-center">
              <div className="rounded-full bg-green-50 p-3">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-semibold">
                {language === 'en' ? 'Upload Successful!' : 'نجح التحميل!'}
              </h3>
              <p className="text-muted-foreground">
                {language === 'en'
                  ? `${validCount} beneficiary groups have been added successfully`
                  : `تم إضافة ${validCount} مجموعة مستفيدين بنجاح`}
              </p>
            </div>
            <Button onClick={handleClose}>
              {language === 'en' ? 'Done' : 'تم'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
