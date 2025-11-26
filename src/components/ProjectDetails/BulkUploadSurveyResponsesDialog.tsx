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

interface BulkUploadSurveyResponsesDialogProps {
  surveyId: string;
  surveyQuestions: any[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (responses: any[]) => Promise<void>;
}

interface ParsedResponse {
  submittedDate: string;
  answers: Record<string, any>;
  selected: boolean;
  errors: string[];
}

export default function BulkUploadSurveyResponsesDialog({
  surveyId,
  surveyQuestions,
  open,
  onOpenChange,
  onUpload
}: BulkUploadSurveyResponsesDialogProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parsedData, setParsedData] = useState<ParsedResponse[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDownloadTemplate = () => {
    const headers = [
      'Response ID',
      'Submitted Date',
      ...surveyQuestions.map(q => q.question_text)
    ];

    const sampleRow = [
      '1',
      new Date().toISOString().split('T')[0],
      ...surveyQuestions.map(q => {
        switch (q.question_type) {
          case 'yes_no': return 'Yes';
          case 'numeric': return '50';
          case 'multiple_choice': return Array.isArray(q.options) ? q.options[0] : '';
          case 'date': return '2024-01-01';
          case 'likert_scale': return '4';
          default: return 'Sample text';
        }
      })
    ];

    const template = [headers, sampleRow];
    const ws = XLSX.utils.aoa_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Survey Responses');
    XLSX.writeFile(wb, `survey_responses_template_${surveyId}.xlsx`);

    toast({
      title: language === 'en' ? 'Template downloaded' : 'تم تنزيل القالب',
      description: language === 'en' 
        ? 'Fill in the template and upload it back' 
        : 'قم بملء القالب وتحميله مرة أخرى'
    });
  };

  const validateResponse = (row: any, index: number): { response: ParsedResponse; isValid: boolean } => {
    const errors: string[] = [];
    const answers: Record<string, any> = {};

    // Validate submitted date
    const submittedDate = row['Submitted Date'];
    if (!submittedDate) {
      errors.push(language === 'en' ? 'Submitted date is required' : 'تاريخ التقديم مطلوب');
    }

    // Validate each question answer
    surveyQuestions.forEach(question => {
      const answer = row[question.question_text];
      
      // Check required questions
      if (question.is_required && (answer === undefined || answer === null || answer === '')) {
        errors.push(language === 'en' 
          ? `Answer required for: ${question.question_text}` 
          : `مطلوب إجابة لـ: ${question.question_text}`);
        return;
      }

      // Type-specific validation
      if (answer !== undefined && answer !== null && answer !== '') {
        switch (question.question_type) {
          case 'yes_no':
            const yesNoValue = String(answer).toLowerCase();
            if (!['yes', 'no', 'نعم', 'لا'].includes(yesNoValue)) {
              errors.push(language === 'en' 
                ? `Invalid yes/no answer for: ${question.question_text}` 
                : `إجابة نعم/لا غير صالحة لـ: ${question.question_text}`);
            } else {
              answers[question.id] = ['yes', 'نعم'].includes(yesNoValue) ? 'yes' : 'no';
            }
            break;

          case 'numeric':
            const numValue = Number(answer);
            if (isNaN(numValue)) {
              errors.push(language === 'en' 
                ? `Invalid numeric answer for: ${question.question_text}` 
                : `إجابة رقمية غير صالحة لـ: ${question.question_text}`);
            } else {
              answers[question.id] = numValue;
            }
            break;

          case 'multiple_choice':
            if (Array.isArray(question.options) && !question.options.includes(answer)) {
              errors.push(language === 'en' 
                ? `Invalid option for: ${question.question_text}` 
                : `خيار غير صالح لـ: ${question.question_text}`);
            } else {
              answers[question.id] = answer;
            }
            break;

          case 'date':
            const dateValue = new Date(answer);
            if (isNaN(dateValue.getTime())) {
              errors.push(language === 'en' 
                ? `Invalid date for: ${question.question_text}` 
                : `تاريخ غير صالح لـ: ${question.question_text}`);
            } else {
              answers[question.id] = answer;
            }
            break;

          case 'likert_scale':
            const likertValue = Number(answer);
            if (isNaN(likertValue) || likertValue < 1 || likertValue > 5) {
              errors.push(language === 'en' 
                ? `Likert scale must be 1-5 for: ${question.question_text}` 
                : `يجب أن يكون مقياس ليكرت 1-5 لـ: ${question.question_text}`);
            } else {
              answers[question.id] = likertValue;
            }
            break;

          default:
            answers[question.id] = String(answer);
        }
      }
    });

    const response: ParsedResponse = {
      submittedDate: submittedDate || new Date().toISOString(),
      answers,
      selected: errors.length === 0,
      errors
    };

    return { response, isValid: errors.length === 0 };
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
            title: language === 'en' ? 'Too many responses' : 'عدد كبير جدًا من الردود',
            description: language === 'en' 
              ? 'Maximum 1,000 responses per upload' 
              : 'الحد الأقصى 1000 رد لكل عملية تحميل',
            variant: 'destructive'
          });
          return;
        }

        const parsed = jsonData.map((row, index) => validateResponse(row, index).response);
        setParsedData(parsed);
        setStep(2);

        const validCount = parsed.filter(r => r.errors.length === 0).length;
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

  const toggleResponse = (index: number) => {
    setParsedData(prev => prev.map((item, i) => 
      i === index ? { ...item, selected: !item.selected } : item
    ));
  };

  const handleConfirmUpload = async () => {
    const selectedResponses = parsedData
      .filter(item => item.selected && item.errors.length === 0)
      .map(({ selected, errors, ...response }) => response);

    if (selectedResponses.length === 0) {
      toast({
        title: language === 'en' ? 'No responses selected' : 'لم يتم تحديد ردود',
        description: language === 'en' 
          ? 'Please select at least one valid response' 
          : 'يرجى تحديد رد صحيح واحد على الأقل',
        variant: 'destructive'
      });
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(selectedResponses);
      setStep(3);
    } catch (error) {
      toast({
        title: language === 'en' ? 'Upload failed' : 'فشل التحميل',
        description: language === 'en' 
          ? 'Failed to save responses. Please try again.' 
          : 'فشل حفظ الردود. يرجى المحاولة مرة أخرى.',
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

  const validCount = parsedData.filter(r => r.errors.length === 0 && r.selected).length;
  const errorCount = parsedData.filter(r => r.errors.length > 0).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Bulk Upload Survey Responses' : 'تحميل ردود الاستبيان بالجملة'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en' 
              ? 'Upload multiple survey responses at once from Excel or CSV file' 
              : 'تحميل عدة ردود استبيان دفعة واحدة من ملف Excel أو CSV'}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Upload Instructions */}
        {step === 1 && (
          <div className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {language === 'en' 
                  ? 'Follow these steps to upload survey responses in bulk:' 
                  : 'اتبع هذه الخطوات لتحميل ردود الاستبيان بالجملة:'}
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
                      ? 'Download the Excel template with survey questions' 
                      : 'قم بتنزيل قالب Excel مع أسئلة الاستبيان'}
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
                    {language === 'en' ? 'Fill in responses' : 'املأ الردود'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' 
                      ? 'Add response data following the template format' 
                      : 'أضف بيانات الردود باتباع تنسيق القالب'}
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
                  {language === 'en' ? 'Review Responses' : 'مراجعة الردود'}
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
                    : (language === 'en' ? `Upload ${validCount} Responses` : `تحميل ${validCount} رد`)}
                </Button>
              </div>
            </div>

            <div className="border rounded-md max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Date' : 'التاريخ'}</TableHead>
                    <TableHead>{language === 'en' ? 'Answers' : 'الإجابات'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((response, index) => (
                    <TableRow key={index} className={response.errors.length > 0 ? 'bg-destructive/5' : ''}>
                      <TableCell>
                        <Checkbox
                          checked={response.selected}
                          onCheckedChange={() => toggleResponse(index)}
                          disabled={response.errors.length > 0}
                        />
                      </TableCell>
                      <TableCell>
                        {response.errors.length === 0 ? (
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
                          <div className="font-medium">
                            {new Date(response.submittedDate).toLocaleDateString()}
                          </div>
                          {response.errors.length > 0 && (
                            <div className="text-xs text-destructive mt-1 max-w-md">
                              {response.errors.slice(0, 2).join(', ')}
                              {response.errors.length > 2 && ` (+${response.errors.length - 2} more)`}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {Object.keys(response.answers).length} {language === 'en' ? 'answers' : 'إجابة'}
                        </div>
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
                  ? `Successfully uploaded ${validCount} survey responses` 
                  : `تم تحميل ${validCount} رد استبيان بنجاح`}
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
