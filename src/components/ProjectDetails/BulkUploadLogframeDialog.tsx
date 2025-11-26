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

interface BulkUploadLogframeDialogProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (items: any[]) => Promise<void>;
}

interface ParsedLogframeItem {
  type: 'Goal' | 'Outcome' | 'Output' | 'Activity';
  name: string;
  description?: string;
  parentName?: string;
  assumptions?: string;
  meansOfVerification?: string;
  selected: boolean;
  errors: string[];
}

export default function BulkUploadLogframeDialog({
  projectId,
  open,
  onOpenChange,
  onUpload
}: BulkUploadLogframeDialogProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parsedData, setParsedData] = useState<ParsedLogframeItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDownloadTemplate = () => {
    const template = [
      {
        'Type': 'Goal',
        'Name': 'Improve community health and well-being',
        'Description': 'Enhance overall health outcomes and quality of life for community members',
        'Parent Name': '',
        'Assumptions': 'Community engagement remains strong',
        'Means of Verification': 'Health surveys, medical records'
      },
      {
        'Type': 'Outcome',
        'Name': 'Increased access to healthcare services',
        'Description': 'More community members have access to quality healthcare',
        'Parent Name': 'Improve community health and well-being',
        'Assumptions': 'Healthcare facilities remain operational',
        'Means of Verification': 'Patient registration data, service utilization reports'
      },
      {
        'Type': 'Output',
        'Name': 'Mobile health clinics established',
        'Description': '5 mobile health units deployed in underserved areas',
        'Parent Name': 'Increased access to healthcare services',
        'Assumptions': 'Vehicles and medical supplies available',
        'Means of Verification': 'Clinic deployment records, service logs'
      },
      {
        'Type': 'Activity',
        'Name': 'Train healthcare workers',
        'Description': 'Provide training to 20 healthcare workers on mobile clinic operations',
        'Parent Name': 'Mobile health clinics established',
        'Assumptions': 'Qualified trainers available',
        'Means of Verification': 'Training attendance sheets, certificates'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Logframe Template');
    
    ws['!cols'] = [
      { wch: 12 },
      { wch: 40 },
      { wch: 50 },
      { wch: 40 },
      { wch: 35 },
      { wch: 35 }
    ];

    XLSX.writeFile(wb, 'logframe_template.xlsx');

    toast({
      title: language === 'en' ? 'Template downloaded' : 'تم تنزيل القالب',
      description: language === 'en' 
        ? 'Fill in the template and upload it back' 
        : 'قم بملء القالب وتحميله مرة أخرى'
    });
  };

  const validateLogframeItem = (row: any, allRows: any[]): { item: ParsedLogframeItem; isValid: boolean } => {
    const errors: string[] = [];
    
    // Validate type
    const validTypes = ['Goal', 'Outcome', 'Output', 'Activity'];
    const type = row['Type'];
    if (!type) {
      errors.push(language === 'en' ? 'Type is required' : 'النوع مطلوب');
    } else if (!validTypes.includes(type)) {
      errors.push(language === 'en' 
        ? 'Type must be: Goal, Outcome, Output, or Activity' 
        : 'يجب أن يكون النوع: Goal، Outcome، Output، أو Activity');
    }

    // Validate name
    if (!row['Name']) {
      errors.push(language === 'en' ? 'Name is required' : 'الاسم مطلوب');
    }

    // Validate hierarchy
    const parentName = row['Parent Name'];
    if (type === 'Goal' && parentName) {
      errors.push(language === 'en' ? 'Goals cannot have parents' : 'لا يمكن أن يكون للأهداف آباء');
    }

    if (type === 'Outcome' && !parentName) {
      errors.push(language === 'en' ? 'Outcomes must reference a Goal' : 'يجب أن تشير النتائج إلى هدف');
    } else if (type === 'Outcome' && parentName) {
      const parent = allRows.find(r => r['Name'] === parentName && r['Type'] === 'Goal');
      if (!parent) {
        errors.push(language === 'en' 
          ? 'Parent Goal not found in upload' 
          : 'لم يتم العثور على الهدف الأب في التحميل');
      }
    }

    if (type === 'Output' && !parentName) {
      errors.push(language === 'en' ? 'Outputs must reference an Outcome' : 'يجب أن تشير المخرجات إلى نتيجة');
    } else if (type === 'Output' && parentName) {
      const parent = allRows.find(r => r['Name'] === parentName && r['Type'] === 'Outcome');
      if (!parent) {
        errors.push(language === 'en' 
          ? 'Parent Outcome not found in upload' 
          : 'لم يتم العثور على النتيجة الأم في التحميل');
      }
    }

    if (type === 'Activity' && !parentName) {
      errors.push(language === 'en' ? 'Activities must reference an Output' : 'يجب أن تشير الأنشطة إلى مخرج');
    } else if (type === 'Activity' && parentName) {
      const parent = allRows.find(r => r['Name'] === parentName && r['Type'] === 'Output');
      if (!parent) {
        errors.push(language === 'en' 
          ? 'Parent Output not found in upload' 
          : 'لم يتم العثور على المخرج الأب في التحميل');
      }
    }

    const item: ParsedLogframeItem = {
      type: type as any || 'Goal',
      name: row['Name'] || '',
      description: row['Description'] || undefined,
      parentName: parentName || undefined,
      assumptions: row['Assumptions'] || undefined,
      meansOfVerification: row['Means of Verification'] || undefined,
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
            title: language === 'en' ? 'Too many items' : 'عدد كبير جدًا من العناصر',
            description: language === 'en' 
              ? 'Maximum 1,000 items per upload' 
              : 'الحد الأقصى 1000 عنصر لكل عملية تحميل',
            variant: 'destructive'
          });
          return;
        }

        const parsed = jsonData.map(row => validateLogframeItem(row, jsonData).item);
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

  const toggleItem = (index: number) => {
    setParsedData(prev => prev.map((item, i) => 
      i === index ? { ...item, selected: !item.selected } : item
    ));
  };

  const handleConfirmUpload = async () => {
    const selectedItems = parsedData
      .filter(item => item.selected && item.errors.length === 0)
      .map(({ selected, errors, parentName, ...item }) => ({
        ...item,
        project_id: projectId,
        parent_name: parentName
      }));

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
          ? 'Failed to save logframe items. Please try again.' 
          : 'فشل حفظ عناصر الإطار المنطقي. يرجى المحاولة مرة أخرى.',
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Goal': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'Outcome': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Output': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Activity': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Bulk Upload Logframe' : 'تحميل الإطار المنطقي بالجملة'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en' 
              ? 'Upload multiple logframe items at once from Excel or CSV file' 
              : 'تحميل عدة عناصر إطار منطقي دفعة واحدة من ملف Excel أو CSV'}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Upload Instructions */}
        {step === 1 && (
          <div className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {language === 'en' 
                  ? 'Follow these steps to upload logframe items in bulk:' 
                  : 'اتبع هذه الخطوات لتحميل عناصر الإطار المنطقي بالجملة:'}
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
                      ? 'Download the Excel template with sample hierarchical data' 
                      : 'قم بتنزيل قالب Excel مع بيانات هرمية نموذجية'}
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
                    {language === 'en' ? 'Fill in logframe items' : 'املأ عناصر الإطار المنطقي'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' 
                      ? 'Add your logframe data maintaining the hierarchy (Goal → Outcome → Output → Activity)' 
                      : 'أضف بيانات الإطار المنطقي مع الحفاظ على التسلسل الهرمي (هدف ← نتيجة ← مخرج ← نشاط)'}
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
                  {language === 'en' ? 'Review Logframe Items' : 'مراجعة عناصر الإطار المنطقي'}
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

            <div className="border rounded-md max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Type' : 'النوع'}</TableHead>
                    <TableHead>{language === 'en' ? 'Name' : 'الاسم'}</TableHead>
                    <TableHead>{language === 'en' ? 'Parent' : 'الأب'}</TableHead>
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
                        <Badge className={getTypeColor(item.type)}>{item.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.name || '-'}</div>
                          {item.errors.length > 0 && (
                            <div className="text-xs text-destructive mt-1">
                              {item.errors.join(', ')}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {item.parentName || '-'}
                        </span>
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
          <div className="space-y-6 text-center py-8">
            <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {language === 'en' ? 'Upload Complete!' : 'اكتمل التحميل!'}
              </h3>
              <p className="text-muted-foreground">
                {language === 'en' 
                  ? `Successfully uploaded ${validCount} logframe items` 
                  : `تم تحميل ${validCount} عنصر إطار منطقي بنجاح`}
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
