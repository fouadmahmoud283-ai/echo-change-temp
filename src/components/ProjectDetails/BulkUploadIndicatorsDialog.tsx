import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Download, CheckCircle, AlertCircle, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { type Indicator } from '@/hooks/useIndicators';

interface BulkUploadIndicatorsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (indicators: Partial<Indicator>[]) => Promise<void>;
}

interface ParsedIndicator {
  name: string;
  type: 'numeric' | 'percentage' | 'qualitative' | 'text';
  target_value: string;
  actual_value: string;
  unit: string;
  source_library?: 'sdg' | 'iris' | 'esg' | 'custom';
  sdg_indicator?: string;
  iris_indicator?: string;
  esg_indicator?: string;
  description?: string;
  calculation_type?: 'sum' | 'average' | 'median' | 'last_collected';
  selected: boolean;
  errors: string[];
}

export default function BulkUploadIndicatorsDialog({ 
  open, 
  onOpenChange, 
  onUpload 
}: BulkUploadIndicatorsDialogProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parsedData, setParsedData] = useState<ParsedIndicator[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDownloadTemplate = () => {
    const template = [
      {
        'Indicator Name': 'Number of beneficiaries reached',
        'Indicator Format': 'numeric',
        'Target Value': '1000',
        'Actual Value': '750',
        'Unit': 'people',
        'Source': 'sdg',
        'SDG Indicator': 'SDG 1.2.1',
        'IRIS+ Indicator': '',
        'ESG Indicator': '',
        'Calculation Type': 'sum',
        'Notes/Description': 'Total number of direct beneficiaries'
      },
      {
        'Indicator Name': 'Project completion rate',
        'Indicator Format': 'percentage',
        'Target Value': '100',
        'Actual Value': '65',
        'Unit': '%',
        'Source': 'custom',
        'SDG Indicator': '',
        'IRIS+ Indicator': '',
        'ESG Indicator': '',
        'Calculation Type': 'average',
        'Notes/Description': 'Overall project completion percentage'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Indicators Template');
    XLSX.writeFile(wb, 'indicators_template.xlsx');

    toast({
      title: language === 'en' ? 'Template downloaded' : 'تم تنزيل القالب',
      description: language === 'en' 
        ? 'Fill in the template and upload it back' 
        : 'قم بملء القالب وتحميله مرة أخرى'
    });
  };

  const validateIndicator = (row: any): { indicator: ParsedIndicator; isValid: boolean } => {
    const errors: string[] = [];
    
    // Required fields validation
    if (!row['Indicator Name']) {
      errors.push(language === 'en' ? 'Name is required' : 'الاسم مطلوب');
    }
    
    if (!row['Indicator Format']) {
      errors.push(language === 'en' ? 'Format is required' : 'التنسيق مطلوب');
    }
    
    const validTypes = ['numeric', 'percentage', 'qualitative', 'text'];
    const type = row['Indicator Format']?.toLowerCase();
    if (!validTypes.includes(type)) {
      errors.push(language === 'en' 
        ? 'Format must be: numeric, percentage, qualitative, or text' 
        : 'يجب أن يكون التنسيق: رقمي، نسبة مئوية، نوعي، أو نص');
    }

    if (!row['Target Value']) {
      errors.push(language === 'en' ? 'Target value is required' : 'القيمة المستهدفة مطلوبة');
    }

    const validSources = ['sdg', 'iris', 'esg', 'custom'];
    const source = row['Source']?.toLowerCase();
    if (source && !validSources.includes(source)) {
      errors.push(language === 'en' 
        ? 'Source must be: sdg, iris, esg, or custom' 
        : 'يجب أن يكون المصدر: sdg، iris، esg، أو مخصص');
    }

    const validCalcTypes = ['sum', 'average', 'median', 'last_collected'];
    const calcType = row['Calculation Type']?.toLowerCase();
    if (calcType && !validCalcTypes.includes(calcType)) {
      errors.push(language === 'en' 
        ? 'Calculation type must be: sum, average, median, or last_collected' 
        : 'يجب أن يكون نوع الحساب: sum، average، median، أو last_collected');
    }

    const indicator: ParsedIndicator = {
      name: row['Indicator Name'] || '',
      type: type as any || 'numeric',
      target_value: String(row['Target Value'] || ''),
      actual_value: String(row['Actual Value'] || ''),
      unit: row['Unit'] || '',
      source_library: (source as any) || 'custom',
      sdg_indicator: row['SDG Indicator'] || undefined,
      iris_indicator: row['IRIS+ Indicator'] || undefined,
      esg_indicator: row['ESG Indicator'] || undefined,
      description: row['Notes/Description'] || undefined,
      calculation_type: (calcType as any) || 'sum',
      selected: errors.length === 0,
      errors
    };

    return { indicator, isValid: errors.length === 0 };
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
            title: language === 'en' ? 'Too many indicators' : 'عدد كبير جدًا من المؤشرات',
            description: language === 'en' 
              ? 'Maximum 1,000 indicators per upload' 
              : 'الحد الأقصى 1000 مؤشر لكل عملية تحميل',
            variant: 'destructive'
          });
          return;
        }

        const parsed = jsonData.map(row => validateIndicator(row).indicator);
        setParsedData(parsed);
        setStep(2);

        const validCount = parsed.filter(i => i.errors.length === 0).length;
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

  const toggleIndicator = (index: number) => {
    setParsedData(prev => prev.map((item, i) => 
      i === index ? { ...item, selected: !item.selected } : item
    ));
  };

  const handleConfirmUpload = async () => {
    const selectedIndicators = parsedData
      .filter(item => item.selected && item.errors.length === 0)
      .map(({ selected, errors, ...indicator }) => indicator);

    if (selectedIndicators.length === 0) {
      toast({
        title: language === 'en' ? 'No indicators selected' : 'لم يتم تحديد مؤشرات',
        description: language === 'en' 
          ? 'Please select at least one valid indicator' 
          : 'يرجى تحديد مؤشر صحيح واحد على الأقل',
        variant: 'destructive'
      });
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(selectedIndicators);
      setStep(3);
    } catch (error) {
      toast({
        title: language === 'en' ? 'Upload failed' : 'فشل التحميل',
        description: language === 'en' 
          ? 'Failed to save indicators. Please try again.' 
          : 'فشل حفظ المؤشرات. يرجى المحاولة مرة أخرى.',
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

  const validCount = parsedData.filter(i => i.errors.length === 0 && i.selected).length;
  const errorCount = parsedData.filter(i => i.errors.length > 0).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Bulk Upload Indicators' : 'تحميل المؤشرات بالجملة'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en' 
              ? 'Upload multiple indicators at once from Excel or CSV file' 
              : 'تحميل عدة مؤشرات دفعة واحدة من ملف Excel أو CSV'}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Upload Instructions */}
        {step === 1 && (
          <div className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {language === 'en' 
                  ? 'Follow these steps to upload indicators in bulk:' 
                  : 'اتبع هذه الخطوات لتحميل المؤشرات بالجملة:'}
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
                    {language === 'en' ? 'Fill in indicators' : 'املأ المؤشرات'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' 
                      ? 'Add your indicator data following the template format' 
                      : 'أضف بيانات المؤشرات الخاصة بك باتباع تنسيق القالب'}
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
                  {language === 'en' ? 'Review Indicators' : 'مراجعة المؤشرات'}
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
                    : (language === 'en' ? `Upload ${validCount} Indicators` : `تحميل ${validCount} مؤشر`)}
                </Button>
              </div>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Name' : 'الاسم'}</TableHead>
                    <TableHead>{language === 'en' ? 'Type' : 'النوع'}</TableHead>
                    <TableHead>{language === 'en' ? 'Target' : 'الهدف'}</TableHead>
                    <TableHead>{language === 'en' ? 'Source' : 'المصدر'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((indicator, index) => (
                    <TableRow key={index} className={indicator.errors.length > 0 ? 'bg-destructive/5' : ''}>
                      <TableCell>
                        <Checkbox
                          checked={indicator.selected}
                          onCheckedChange={() => toggleIndicator(index)}
                          disabled={indicator.errors.length > 0}
                        />
                      </TableCell>
                      <TableCell>
                        {indicator.errors.length === 0 ? (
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
                          <div className="font-medium">{indicator.name || '-'}</div>
                          {indicator.errors.length > 0 && (
                            <div className="text-xs text-destructive mt-1">
                              {indicator.errors.join(', ')}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{indicator.type}</Badge>
                      </TableCell>
                      <TableCell>{indicator.target_value} {indicator.unit}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{indicator.source_library?.toUpperCase()}</Badge>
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
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">
                {language === 'en' ? 'Upload Successful!' : 'تم التحميل بنجاح!'}
              </h3>
              <p className="text-muted-foreground">
                {language === 'en' 
                  ? `${validCount} indicators have been added to the project` 
                  : `تمت إضافة ${validCount} مؤشر إلى المشروع`}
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
