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
import { format } from 'date-fns';
import type { FinancialExpense } from '@/hooks/useFinancialExpenses';
import type { FinancialIncome } from '@/hooks/useFinancialIncome';

interface BulkUploadFinancialsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'expenses' | 'income';
  onUpload: (items: any[]) => Promise<void>;
}

interface ParsedExpense {
  date: string;
  category: string;
  description: string;
  amount: number;
  payment_type: string;
  selected: boolean;
  errors: string[];
}

interface ParsedIncome {
  date: string;
  source: string;
  description: string;
  amount: number;
  selected: boolean;
  errors: string[];
}

type ParsedItem = ParsedExpense | ParsedIncome;

export default function BulkUploadFinancialsDialog({
  open,
  onOpenChange,
  mode,
  onUpload
}: BulkUploadFinancialsDialogProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parsedData, setParsedData] = useState<ParsedItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDownloadTemplate = () => {
    if (mode === 'expenses') {
      const template = [
        {
          'Date': '2024-01-15',
          'Category': 'Salaries',
          'Description': 'Staff salaries for January',
          'Amount': 5000,
          'Payment Type': 'Bank Transfer'
        },
        {
          'Date': '2024-01-20',
          'Category': 'Equipment',
          'Description': 'Office equipment purchase',
          'Amount': 1200,
          'Payment Type': 'Credit Card'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(template);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Expenses Template');
      XLSX.writeFile(wb, 'expenses_template.xlsx');
    } else {
      const template = [
        {
          'Date': '2024-01-10',
          'Source': 'Grant - Foundation ABC',
          'Description': 'Q1 project funding',
          'Amount': 50000
        },
        {
          'Date': '2024-02-01',
          'Source': 'Donation - Individual',
          'Description': 'General support',
          'Amount': 1000
        }
      ];

      const ws = XLSX.utils.json_to_sheet(template);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Income Template');
      XLSX.writeFile(wb, 'income_template.xlsx');
    }

    toast({
      title: language === 'en' ? 'Template downloaded' : 'تم تنزيل القالب',
      description: language === 'en'
        ? 'Fill in the template and upload it back'
        : 'قم بملء القالب وتحميله مرة أخرى'
    });
  };

  const validateExpense = (row: any): { item: ParsedExpense; isValid: boolean } => {
    const errors: string[] = [];

    if (!row['Date']) {
      errors.push(language === 'en' ? 'Date is required' : 'التاريخ مطلوب');
    } else {
      const date = new Date(row['Date']);
      if (isNaN(date.getTime())) {
        errors.push(language === 'en' ? 'Invalid date format' : 'تنسيق التاريخ غير صحيح');
      }
    }

    if (!row['Category']) {
      errors.push(language === 'en' ? 'Category is required' : 'الفئة مطلوبة');
    }

    if (!row['Description']) {
      errors.push(language === 'en' ? 'Description is required' : 'الوصف مطلوب');
    }

    const amount = Number(row['Amount']);
    if (!row['Amount'] || isNaN(amount) || amount <= 0) {
      errors.push(language === 'en' ? 'Valid amount (>0) is required' : 'المبلغ الصحيح (>0) مطلوب');
    }

    if (!row['Payment Type']) {
      errors.push(language === 'en' ? 'Payment type is required' : 'نوع الدفع مطلوب');
    }

    const item: ParsedExpense = {
      date: row['Date'] ? format(new Date(row['Date']), 'yyyy-MM-dd') : '',
      category: row['Category'] || '',
      description: row['Description'] || '',
      amount: amount || 0,
      payment_type: row['Payment Type'] || '',
      selected: errors.length === 0,
      errors
    };

    return { item, isValid: errors.length === 0 };
  };

  const validateIncome = (row: any): { item: ParsedIncome; isValid: boolean } => {
    const errors: string[] = [];

    if (!row['Date']) {
      errors.push(language === 'en' ? 'Date is required' : 'التاريخ مطلوب');
    } else {
      const date = new Date(row['Date']);
      if (isNaN(date.getTime())) {
        errors.push(language === 'en' ? 'Invalid date format' : 'تنسيق التاريخ غير صحيح');
      }
    }

    if (!row['Source']) {
      errors.push(language === 'en' ? 'Source is required' : 'المصدر مطلوب');
    }

    if (!row['Description']) {
      errors.push(language === 'en' ? 'Description is required' : 'الوصف مطلوب');
    }

    const amount = Number(row['Amount']);
    if (!row['Amount'] || isNaN(amount) || amount <= 0) {
      errors.push(language === 'en' ? 'Valid amount (>0) is required' : 'المبلغ الصحيح (>0) مطلوب');
    }

    const item: ParsedIncome = {
      date: row['Date'] ? format(new Date(row['Date']), 'yyyy-MM-dd') : '',
      source: row['Source'] || '',
      description: row['Description'] || '',
      amount: amount || 0,
      selected: errors.length === 0,
      errors
    };

    return { item, isValid: errors.length === 0 };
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
            title: language === 'en' ? 'Too many records' : 'عدد كبير جدًا من السجلات',
            description: language === 'en'
              ? 'Maximum 1,000 records per upload'
              : 'الحد الأقصى 1000 سجل لكل عملية تحميل',
            variant: 'destructive'
          });
          return;
        }

        const parsed = jsonData.map(row =>
          mode === 'expenses' ? validateExpense(row).item : validateIncome(row).item
        );
        setParsedData(parsed);
        setStep(2);

        const validCount = parsed.filter(item => item.errors.length === 0).length;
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

  const toggleItem = (index: number) => {
    setParsedData(prev => prev.map((item, i) =>
      i === index ? { ...item, selected: !item.selected } : item
    ));
  };

  const handleConfirmUpload = async () => {
    const selectedItems = parsedData
      .filter(item => item.selected && item.errors.length === 0)
      .map(({ selected, errors, ...item }) => item);

    if (selectedItems.length === 0) {
      toast({
        title: language === 'en' ? 'No items selected' : 'لم يتم تحديد عناصر',
        description: language === 'en'
          ? 'Please select at least one valid item'
          : 'يرجى تحديد عنصر صحيح واحد على الأقل',
        variant: 'destructive'
      });
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(selectedItems);
      setStep(3);
    } catch (error) {
      toast({
        title: language === 'en' ? 'Upload failed' : 'فشل التحميل',
        description: language === 'en'
          ? 'Failed to save items. Please try again.'
          : 'فشل حفظ العناصر. يرجى المحاولة مرة أخرى.',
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

  const validCount = parsedData.filter(item => item.errors.length === 0 && item.selected).length;
  const errorCount = parsedData.filter(item => item.errors.length > 0).length;

  const title = mode === 'expenses'
    ? (language === 'en' ? 'Bulk Upload Expenses' : 'تحميل المصروفات بالجملة')
    : (language === 'en' ? 'Bulk Upload Income' : 'تحميل الدخل بالجملة');

  const description = mode === 'expenses'
    ? (language === 'en'
      ? 'Upload multiple expenses at once from Excel or CSV file'
      : 'تحميل عدة مصروفات دفعة واحدة من ملف Excel أو CSV')
    : (language === 'en'
      ? 'Upload multiple income records at once from Excel or CSV file'
      : 'تحميل عدة سجلات دخل دفعة واحدة من ملف Excel أو CSV');

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {/* Step 1: Upload Instructions */}
        {step === 1 && (
          <div className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {language === 'en'
                  ? 'Follow these steps to upload data in bulk:'
                  : 'اتبع هذه الخطوات لتحميل البيانات بالجملة:'}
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
                    {language === 'en' ? 'Fill in data' : 'املأ البيانات'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en'
                      ? 'Add your data following the template format'
                      : 'أضف بياناتك باتباع تنسيق القالب'}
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
                  {language === 'en' ? 'Review Items' : 'مراجعة العناصر'}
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
                    : (language === 'en' ? `Upload ${validCount} Items` : `تحميل ${validCount} عنصر`)}
                </Button>
              </div>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Date' : 'التاريخ'}</TableHead>
                    <TableHead>
                      {mode === 'expenses'
                        ? (language === 'en' ? 'Category' : 'الفئة')
                        : (language === 'en' ? 'Source' : 'المصدر')}
                    </TableHead>
                    <TableHead>{language === 'en' ? 'Description' : 'الوصف'}</TableHead>
                    <TableHead>{language === 'en' ? 'Amount' : 'المبلغ'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((item, index) => (
                    <TableRow key={index} className={item.errors.length > 0 ? 'bg-destructive/5' : ''}>
                      <TableCell>
                        <Checkbox
                          checked={item.selected}
                          onCheckedChange={() => toggleItem(index)}
                          disabled={item.errors.length > 0}
                        />
                      </TableCell>
                      <TableCell>
                        {item.errors.length === 0 ? (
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
                          <div>{item.date || '-'}</div>
                          {item.errors.length > 0 && (
                            <div className="text-xs text-destructive mt-1">
                              {item.errors.join(', ')}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {'category' in item ? item.category : item.source}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {item.description || '-'}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {item.amount?.toLocaleString() || '-'}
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
                  ? `${validCount} items have been added successfully`
                  : `تم إضافة ${validCount} عنصر بنجاح`}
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
