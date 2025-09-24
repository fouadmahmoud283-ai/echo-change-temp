import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { FileText, Download, Calendar, BarChart3, Users, Target, Share, Plus, Eye, Filter } from 'lucide-react';
interface ProjectReportsProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

interface Report {
  id: string;
  title: string;
  type: 'monthly' | 'quarterly' | 'annual' | 'custom';
  format: 'pdf' | 'excel' | 'word';
  status: 'generated' | 'pending' | 'failed';
  generatedDate: string;
  fileSize: string;
  includedSections: string[];
  downloadCount: number;
  createdBy: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  sections: string[];
  estimatedPages: number;
  frequency: string;
}

// Demo reports data
const demoReports: Report[] = [
  {
    id: '1',
    title: 'Q1 2024 Progress Report',
    type: 'quarterly',
    format: 'pdf',
    status: 'generated',
    generatedDate: '2024-04-01',
    fileSize: '2.3 MB',
    includedSections: ['Executive Summary', 'Progress Overview', 'Beneficiaries', 'Indicators', 'Financial Summary'],
    downloadCount: 12,
    createdBy: 'Sarah Johnson'
  },
  {
    id: '2',
    title: 'Monthly Impact Summary - March 2024',
    type: 'monthly',
    format: 'excel',
    status: 'generated',
    generatedDate: '2024-03-31',
    fileSize: '1.1 MB',
    includedSections: ['Key Metrics', 'Beneficiaries Data', 'Budget Utilization'],
    downloadCount: 8,
    createdBy: 'Ahmed Hassan'
  },
  {
    id: '3',
    title: 'Donor Report - Mid-term Evaluation',
    type: 'custom',
    format: 'pdf',
    status: 'generated',
    generatedDate: '2024-02-15',
    fileSize: '4.7 MB',
    includedSections: ['Executive Summary', 'Theory of Change', 'Impact Assessment', 'Financial Report', 'Appendices'],
    downloadCount: 25,
    createdBy: 'Maria Rodriguez'
  },
  {
    id: '4',
    title: 'Annual Planning Report 2024',
    type: 'annual',
    format: 'word',
    status: 'pending',
    generatedDate: '2024-01-15',
    fileSize: 'Generating...',
    includedSections: ['Strategic Overview', 'Annual Goals', 'Resource Planning'],
    downloadCount: 0,
    createdBy: 'Dr. Michael Chen'
  }
];

// Demo report templates
const reportTemplates: ReportTemplate[] = [
  {
    id: '1',
    name: 'Standard Progress Report',
    description: 'Comprehensive project progress report with all key metrics and analysis',
    sections: ['Executive Summary', 'Project Overview', 'Progress Against Objectives', 'Beneficiaries Analysis', 'Indicators Dashboard', 'Financial Summary', 'Challenges & Lessons Learned', 'Next Steps'],
    estimatedPages: 25,
    frequency: 'Quarterly'
  },
  {
    id: '2',
    name: 'Donor Report Template',
    description: 'Formal report template designed for donor requirements and compliance',
    sections: ['Cover Page', 'Executive Summary', 'Project Background', 'Implementation Progress', 'Impact Assessment', 'Financial Reporting', 'Risk Management', 'Sustainability Plan', 'Appendices'],
    estimatedPages: 35,
    frequency: 'Semi-annual'
  },
  {
    id: '3',
    name: 'Quick Monthly Update',
    description: 'Concise monthly summary focusing on key performance indicators',
    sections: ['Key Highlights', 'Progress Metrics', 'Beneficiaries Update', 'Budget Status', 'Upcoming Activities'],
    estimatedPages: 8,
    frequency: 'Monthly'
  },
  {
    id: '4',
    name: 'Impact Assessment Report',
    description: 'Detailed analysis of project impact and outcomes measurement',
    sections: ['Methodology', 'Baseline vs Current', 'Outcome Analysis', 'Impact Stories', 'Statistical Analysis', 'Recommendations'],
    estimatedPages: 40,
    frequency: 'Annual'
  }
];

export default function ProjectReports({ project }: ProjectReportsProps) {
  const { language } = useLanguage();
  const [reports, setReports] = useState<Report[]>(demoReports);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [formatFilter, setFormatFilter] = useState<string>('all');

  const filteredReports = reports.filter(report => {
    const matchesType = typeFilter === 'all' || report.type === typeFilter;
    const matchesFormat = formatFilter === 'all' || report.format === formatFilter;
    return matchesType && matchesFormat;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'generated':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'monthly':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'quarterly':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'annual':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'custom':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'pdf':
        return <FileText className="h-4 w-4 text-red-600" />;
      case 'excel':
        return <BarChart3 className="h-4 w-4 text-green-600" />;
      case 'word':
        return <FileText className="h-4 w-4 text-blue-600" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    if (language === 'en') {
      return status.charAt(0).toUpperCase() + status.slice(1);
    }
    switch (status) {
      case 'generated': return 'تم الإنشاء';
      case 'pending': return 'قيد الإنشاء';
      case 'failed': return 'فشل';
      default: return status;
    }
  };

  const getTypeLabel = (type: string) => {
    if (language === 'en') {
      return type.charAt(0).toUpperCase() + type.slice(1);
    }
    switch (type) {
      case 'monthly': return 'شهري';
      case 'quarterly': return 'ربع سنوي';
      case 'annual': return 'سنوي';
      case 'custom': return 'مخصص';
      default: return type;
    }
  };

  // Calculate statistics
  const totalReports = reports.length;
  const generatedReports = reports.filter(r => r.status === 'generated').length;
  const totalDownloads = reports.reduce((sum, r) => sum + r.downloadCount, 0);
  const pendingReports = reports.filter(r => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Reports' : 'إجمالي التقارير'}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReports}</div>
            <p className="text-xs text-muted-foreground">
              {generatedReports} {language === 'en' ? 'generated' : 'تم إنشاؤها'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Downloads' : 'إجمالي التحميلات'}
            </CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDownloads}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Across all reports' : 'عبر جميع التقارير'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'In Progress' : 'قيد الإنشاء'}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReports}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Currently generating' : 'يتم إنشاؤها حالياً'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Latest Report' : 'أحدث تقرير'}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">Q1 2024</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? '12 downloads' : '12 تحميل'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder={language === 'en' ? 'Filter by type' : 'تصفية حسب النوع'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === 'en' ? 'All Types' : 'جميع الأنواع'}</SelectItem>
              <SelectItem value="monthly">{getTypeLabel('monthly')}</SelectItem>
              <SelectItem value="quarterly">{getTypeLabel('quarterly')}</SelectItem>
              <SelectItem value="annual">{getTypeLabel('annual')}</SelectItem>
              <SelectItem value="custom">{getTypeLabel('custom')}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={formatFilter} onValueChange={setFormatFilter}>
            <SelectTrigger className="w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder={language === 'en' ? 'Filter by format' : 'تصفية حسب التنسيق'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === 'en' ? 'All Formats' : 'جميع التنسيقات'}</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="excel">Excel</SelectItem>
              <SelectItem value="word">Word</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsTemplateDialogOpen(true)}>
            <Eye className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Templates' : 'القوالب'}
          </Button>
          <Button onClick={() => setIsGenerateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Generate Report' : 'إنشاء تقرير'}
          </Button>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report) => (
          <Card key={report.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="font-semibold text-sm leading-tight">{report.title}</h3>
                  <div className="flex items-center gap-2">
                    <Badge className={getTypeColor(report.type)}>
                      {getTypeLabel(report.type)}
                    </Badge>
                    <Badge className={getStatusColor(report.status)}>
                      {getStatusLabel(report.status)}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {getFormatIcon(report.format)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>{language === 'en' ? 'Generated' : 'تم الإنشاء'}:</span>
                  <span>{new Date(report.generatedDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === 'en' ? 'Size' : 'الحجم'}:</span>
                  <span>{report.fileSize}</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === 'en' ? 'Downloads' : 'التحميلات'}:</span>
                  <span>{report.downloadCount}</span>
                </div>
              </div>
              
              <div>
                <div className="text-xs font-medium mb-2">
                  {language === 'en' ? 'Included Sections' : 'الأقسام المضمنة'}:
                </div>
                <div className="flex flex-wrap gap-1">
                  {report.includedSections.slice(0, 3).map((section, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {section}
                    </Badge>
                  ))}
                  {report.includedSections.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{report.includedSections.length - 3}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                {report.status === 'generated' && (
                  <Button size="sm" className="flex-1">
                    <Download className="h-4 w-4 mr-1" />
                    {language === 'en' ? 'Download' : 'تحميل'}
                  </Button>
                )}
                {report.status === 'pending' && (
                  <div className="flex-1">
                    <Progress value={65} className="h-2" />
                    <div className="text-xs text-center mt-1">
                      {language === 'en' ? 'Generating...' : 'جاري الإنشاء...'}
                    </div>
                  </div>
                )}
                <Button variant="outline" size="sm">
                  <Share className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="text-xs text-muted-foreground">
                {language === 'en' ? 'Created by' : 'أنشأه'}: {report.createdBy}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Generate Report Dialog */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {language === 'en' ? 'Generate New Report' : 'إنشاء تقرير جديد'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Configure your report settings and select the sections to include.'
                : 'قم بتكوين إعدادات التقرير واختر الأقسام المراد تضمينها.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="reportType">
                  {language === 'en' ? 'Report Type' : 'نوع التقرير'}
                </Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'en' ? 'Select report type' : 'اختر نوع التقرير'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">{getTypeLabel('monthly')}</SelectItem>
                    <SelectItem value="quarterly">{getTypeLabel('quarterly')}</SelectItem>
                    <SelectItem value="annual">{getTypeLabel('annual')}</SelectItem>
                    <SelectItem value="custom">{getTypeLabel('custom')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="format">
                  {language === 'en' ? 'Output Format' : 'تنسيق الإخراج'}
                </Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'en' ? 'Select format' : 'اختر التنسيق'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF Document</SelectItem>
                    <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                    <SelectItem value="word">Word Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>
                  {language === 'en' ? 'Include Sections' : 'الأقسام المضمنة'}
                </Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    'Executive Summary',
                    'Project Overview', 
                    'Progress Metrics',
                    'Beneficiaries Analysis',
                    'Indicators Dashboard',
                    'Financial Summary',
                    'Challenges & Risks',
                    'Next Steps'
                  ].map((section) => (
                    <div key={section} className="flex items-center space-x-2">
                      <Checkbox id={section} defaultChecked />
                      <Label htmlFor={section} className="text-sm">
                        {section}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="notes">
                  {language === 'en' ? 'Additional Notes' : 'ملاحظات إضافية'}
                </Label>
                <Textarea
                  id="notes"
                  placeholder={language === 'en' 
                    ? 'Any specific requirements or focus areas for this report...'
                    : 'أي متطلبات محددة أو مجالات تركيز لهذا التقرير...'
                  }
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsGenerateDialogOpen(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button onClick={() => setIsGenerateDialogOpen(false)}>
              {language === 'en' ? 'Generate Report' : 'إنشاء تقرير'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Templates Dialog */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {language === 'en' ? 'Report Templates' : 'قوالب التقارير'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Choose from pre-configured report templates or create your own.'
                : 'اختر من قوالب التقارير المهيأة مسبقاً أو أنشئ قالبك الخاص.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportTemplates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {template.description}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {template.estimatedPages} {language === 'en' ? 'pages' : 'صفحة'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm font-medium mb-1">
                        {language === 'en' ? 'Frequency' : 'التكرار'}: {template.frequency}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-2">
                        {language === 'en' ? 'Sections' : 'الأقسام'}:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {template.sections.slice(0, 4).map((section, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {section}
                          </Badge>
                        ))}
                        {template.sections.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.sections.length - 4}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button 
                      className="w-full mt-3" 
                      onClick={() => {
                        setSelectedTemplate(template);
                        setIsTemplateDialogOpen(false);
                        setIsGenerateDialogOpen(true);
                      }}
                    >
                      {language === 'en' ? 'Use Template' : 'استخدام القالب'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
              {language === 'en' ? 'Close' : 'إغلاق'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}