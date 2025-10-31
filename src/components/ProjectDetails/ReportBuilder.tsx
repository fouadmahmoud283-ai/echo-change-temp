import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSavedReports, SavedReport } from '@/hooks/useSavedReports';
import { useReportData } from '@/hooks/useReportData';
import { useBeneficiaries } from '@/hooks/useBeneficiaries';
import { useIndicators } from '@/hooks/useIndicators';
import { useSurveys } from '@/hooks/useSurveys';
import { useReportTemplates } from '@/hooks/useReportTemplates';
import { Calendar as CalendarIcon, Save, FileText, Download, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { getTranslation, formatDateRTL } from '@/translations/reports';

const getDateRangeFromPreset = (preset: string): { from: Date; to: Date } | null => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (preset) {
    case 'lastMonth': {
      const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from: firstDay, to: lastDay };
    }
    case 'lastQuarter': {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const lastQuarterStart = new Date(now.getFullYear(), (currentQuarter - 1) * 3, 1);
      const lastQuarterEnd = new Date(now.getFullYear(), currentQuarter * 3, 0);
      return { from: lastQuarterStart, to: lastQuarterEnd };
    }
    case 'lastYear': {
      const firstDay = new Date(now.getFullYear() - 1, 0, 1);
      const lastDay = new Date(now.getFullYear() - 1, 11, 31);
      return { from: firstDay, to: lastDay };
    }
    case 'thisMonth': {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: firstDay, to: today };
    }
    case 'thisQuarter': {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const quarterStart = new Date(now.getFullYear(), currentQuarter * 3, 1);
      return { from: quarterStart, to: today };
    }
    case 'thisYear': {
      const firstDay = new Date(now.getFullYear(), 0, 1);
      return { from: firstDay, to: today };
    }
    default:
      return null;
  }
};

interface ReportBuilderProps {
  projectId: string;
  onClose: () => void;
  editingReport?: SavedReport;
}

export const ReportBuilder = ({ projectId, onClose, editingReport }: ReportBuilderProps) => {
  const { language } = useLanguage();
  const t = (key: string) => getTranslation(key, language);
  const isRTL = language === 'ar';
  const { createSavedReport, updateSavedReport } = useSavedReports(projectId);
  const { beneficiaries } = useBeneficiaries(projectId);
  const { indicators } = useIndicators(projectId);
  const { surveys } = useSurveys(projectId);
  const { systemTemplates, customTemplates } = useReportTemplates();

  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [title, setTitle] = useState(editingReport?.title || '');
  const [description, setDescription] = useState(editingReport?.description || '');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: editingReport?.filters.dateRange?.from ? new Date(editingReport.filters.dateRange.from) : undefined,
    to: editingReport?.filters.dateRange?.to ? new Date(editingReport.filters.dateRange.to) : undefined,
  });
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(
    editingReport?.filters.indicators || []
  );
  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState<string[]>(
    editingReport?.filters.beneficiaries || []
  );
  const [selectedSurveys, setSelectedSurveys] = useState<string[]>(
    editingReport?.filters.surveys || []
  );
  const [selectedSdgs, setSelectedSdgs] = useState<string[]>(
    editingReport?.filters.sdgs || []
  );
  const [reportFormat, setReportFormat] = useState<'table' | 'charts' | 'narrative'>('table');

  // Apply template when selected
  useEffect(() => {
    if (selectedTemplate) {
      const template = [...systemTemplates, ...customTemplates].find(t => t.id === selectedTemplate);
      if (template) {
        // Apply template filters
        if (template.default_filters?.dateRange) {
          // Check for preset
          if (template.default_filters.dateRange.preset) {
            const range = getDateRangeFromPreset(template.default_filters.dateRange.preset);
            if (range) {
              setDateRange(range);
            }
          } else if (template.default_filters.dateRange.from || template.default_filters.dateRange.to) {
            // Use explicit dates if provided
            setDateRange({
              from: template.default_filters.dateRange.from ? new Date(template.default_filters.dateRange.from) : undefined,
              to: template.default_filters.dateRange.to ? new Date(template.default_filters.dateRange.to) : undefined,
            });
          }
        }
        
        // Apply title and description only if not editing
        if (!editingReport) {
          if (!title) {
            setTitle(template.name);
          }
          if (!description) {
            setDescription(template.description || '');
          }
        }
      }
    }
  }, [selectedTemplate, systemTemplates, customTemplates]);

  // Restore all fields when editing a report
  useEffect(() => {
    if (editingReport) {
      // Restore all fields from the saved report
      setTitle(editingReport.title);
      setDescription(editingReport.description || '');
      
      // Restore date range
      if (editingReport.filters.dateRange) {
        const range = editingReport.filters.dateRange;
        setDateRange({
          from: range.from ? new Date(range.from) : undefined,
          to: range.to ? new Date(range.to) : undefined,
        });
      }
      
      // Restore other filters
      if (editingReport.filters.indicators) {
        setSelectedIndicators(editingReport.filters.indicators);
      }
      if (editingReport.filters.beneficiaries) {
        setSelectedBeneficiaries(editingReport.filters.beneficiaries);
      }
      if (editingReport.filters.surveys) {
        setSelectedSurveys(editingReport.filters.surveys);
      }
      if (editingReport.filters.sdgs) {
        setSelectedSdgs(editingReport.filters.sdgs);
      }
    }
  }, [editingReport]);

  const { data: reportData } = useReportData(projectId, {
    dateRange: {
      from: dateRange.from?.toISOString(),
      to: dateRange.to?.toISOString(),
    },
    indicators: selectedIndicators,
    beneficiaries: selectedBeneficiaries,
    surveys: selectedSurveys,
    sdgs: selectedSdgs,
  });

  const sdgOptions = [
    'SDG 1: No Poverty',
    'SDG 2: Zero Hunger',
    'SDG 3: Good Health and Well-being',
    'SDG 4: Quality Education',
    'SDG 5: Gender Equality',
    'SDG 6: Clean Water and Sanitation',
    'SDG 7: Affordable and Clean Energy',
    'SDG 8: Decent Work and Economic Growth',
    'SDG 9: Industry, Innovation and Infrastructure',
    'SDG 10: Reduced Inequality',
    'SDG 11: Sustainable Cities and Communities',
    'SDG 12: Responsible Consumption and Production',
    'SDG 13: Climate Action',
    'SDG 14: Life Below Water',
    'SDG 15: Life on Land',
    'SDG 16: Peace and Justice Strong Institutions',
    'SDG 17: Partnerships to achieve the Goal',
  ];

  const handleSaveReport = async () => {
    if (!title.trim()) {
      toast.error(t('Please enter a report title'));
      return;
    }

    const reportData = {
      project_id: projectId,
      title: title.trim(),
      description: description.trim(),
      filters: {
        dateRange: {
          from: dateRange.from?.toISOString(),
          to: dateRange.to?.toISOString(),
        },
        indicators: selectedIndicators,
        beneficiaries: selectedBeneficiaries,
        surveys: selectedSurveys,
        sdgs: selectedSdgs,
      },
    };

    try {
      if (editingReport) {
        await updateSavedReport.mutateAsync({ id: editingReport.id, ...reportData });
      } else {
        await createSavedReport.mutateAsync(reportData);
      }
      onClose();
    } catch (error) {
      console.error('Error saving report:', error);
    }
  };

  const handleGenerateAIReport = () => {
    toast.info(t('AI Report Generation coming soon!'));
  };

  const handleExportReport = (format: 'pdf' | 'excel' | 'word') => {
    toast.info(t(`Exporting to ${format.toUpperCase()}...`));
  };

  return (
    <div className={`space-y-6 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">
          {editingReport ? t('Edit Report') : t('Create New Report')}
        </h3>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerateAIReport} className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            {t('AI Generate')}
          </Button>
          <Button onClick={onClose} variant="ghost">
            {t('Cancel')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Report Configuration')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Template Selection */}
              <div>
                <Label htmlFor="template" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {t('Report Template')}
                </Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('Select a template...')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="custom">
                      {t('Custom Report')}
                    </SelectItem>
                    {systemTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        <div>
                          <div className="font-medium">{template.name}</div>
                          {template.description && (
                            <div className="text-xs text-muted-foreground">
                              {template.description}
                            </div>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedTemplate && selectedTemplate !== 'custom' && (
                <div className="mt-2 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">
                    {t('Template Applied')}
                  </p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    {(() => {
                      const template = [...systemTemplates, ...customTemplates].find(t => t.id === selectedTemplate);
                      if (template?.sections) {
                        return (
                          <div className="flex flex-wrap gap-1">
                            {template.sections.map((section: string) => (
                              <Badge key={section} variant="secondary" className="text-xs">
                                {section}
                              </Badge>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="title">{t('Report Title')}</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('Enter report title...')}
                />
              </div>

              <div>
                <Label htmlFor="description">{t('Description')}</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('Enter report description...')}
                  rows={3}
                />
              </div>

              <div>
                <Label>{t('Report Format')}</Label>
                <Select value={reportFormat} onValueChange={(value: any) => setReportFormat(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="table">{t('Table Format')}</SelectItem>
                    <SelectItem value="charts">{t('Charts & Graphs')}</SelectItem>
                    <SelectItem value="narrative">{t('Narrative Report')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t('From Date')}</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full text-left font-normal flex items-center',
                          !dateRange.from && 'text-muted-foreground',
                          isRTL ? 'justify-end pl-3' : 'justify-start pl-3'
                        )}
                      >
                        <CalendarIcon className={isRTL ? 'ml-2 h-4 w-4' : 'mr-2 h-4 w-4'} />
                        {dateRange.from ? formatDateRTL(dateRange.from, language) : t('Pick a date')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[100] pointer-events-auto" align="start">
                      <Calendar
                        mode="single"
                        selected={dateRange.from}
                        onSelect={(date) => setDateRange(prev => ({ ...prev, from: date }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label>{t('To Date')}</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full text-left font-normal flex items-center',
                          !dateRange.to && 'text-muted-foreground',
                          isRTL ? 'justify-end pl-3' : 'justify-start pl-3'
                        )}
                      >
                        <CalendarIcon className={isRTL ? 'ml-2 h-4 w-4' : 'mr-2 h-4 w-4'} />
                        {dateRange.to ? formatDateRTL(dateRange.to, language) : t('Pick a date')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[100] pointer-events-auto" align="start">
                      <Calendar
                        mode="single"
                        selected={dateRange.to}
                        onSelect={(date) => setDateRange(prev => ({ ...prev, to: date }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Data Filters')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* SDGs Filter */}
              <div>
                <Label>{t('SDG Goals')}</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {sdgOptions.map((sdg) => (
                    <div key={sdg} className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                      <Checkbox
                        id={sdg}
                        checked={selectedSdgs.includes(sdg)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedSdgs([...selectedSdgs, sdg]);
                          } else {
                            setSelectedSdgs(selectedSdgs.filter(s => s !== sdg));
                          }
                        }}
                      />
                      <Label htmlFor={sdg} className="text-sm">
                        {sdg.split(':')[0]}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Indicators Filter */}
              {indicators && indicators.length > 0 && (
                <div>
                  <Label>{t('Indicators')}</Label>
                  <div className="space-y-2 mt-2 max-h-32 overflow-y-auto">
                    {indicators.map((indicator) => (
                      <div key={indicator.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={indicator.id}
                          checked={selectedIndicators.includes(indicator.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedIndicators([...selectedIndicators, indicator.id]);
                            } else {
                              setSelectedIndicators(selectedIndicators.filter(i => i !== indicator.id));
                            }
                          }}
                        />
                        <Label htmlFor={indicator.id} className="text-sm">
                          {indicator.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Beneficiaries Filter */}
              {beneficiaries && beneficiaries.length > 0 && (
                <div>
                  <Label>{t('Beneficiary Groups')}</Label>
                  <div className="space-y-2 mt-2 max-h-32 overflow-y-auto">
                    {beneficiaries.map((beneficiary) => (
                      <div key={beneficiary.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={beneficiary.id}
                          checked={selectedBeneficiaries.includes(beneficiary.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedBeneficiaries([...selectedBeneficiaries, beneficiary.id]);
                            } else {
                              setSelectedBeneficiaries(selectedBeneficiaries.filter(b => b !== beneficiary.id));
                            }
                          }}
                        />
                        <Label htmlFor={beneficiary.id} className="text-sm">
                          {beneficiary.group_name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Surveys Filter */}
              {surveys && surveys.length > 0 && (
                <div>
                  <Label>{t('Surveys')}</Label>
                  <div className="space-y-2 mt-2 max-h-32 overflow-y-auto">
                    {surveys.map((survey) => (
                      <div key={survey.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={survey.id}
                          checked={selectedSurveys.includes(survey.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedSurveys([...selectedSurveys, survey.id]);
                            } else {
                              setSelectedSurveys(selectedSurveys.filter(s => s !== survey.id));
                            }
                          }}
                        />
                        <Label htmlFor={survey.id} className="text-sm">
                          {survey.title}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Report Preview')}</CardTitle>
            </CardHeader>
            <CardContent>
              {reportData ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm">{t('Summary')}</h4>
                    <div className="text-sm text-muted-foreground space-y-1 mt-2">
                      <div>{t('Beneficiaries')}: {reportData.beneficiaries.total}</div>
                      <div>{t('Indicators')}: {reportData.indicators.length}</div>
                      <div>{t('Surveys')}: {reportData.surveys.total}</div>
                      <div>{t('Team Members')}: {reportData.team.total}</div>
                    </div>
                  </div>
                  
                  {reportData.indicators.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm">{t('Top Indicators')}</h4>
                      <div className="space-y-2 mt-2">
                        {reportData.indicators.slice(0, 3).map((indicator) => (
                          <div key={indicator.id} className="flex justify-between items-center text-sm">
                            <span className="truncate">{indicator.name}</span>
                            <Badge variant={indicator.progress >= 80 ? 'default' : 'secondary'}>
                              {indicator.progress}%
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">
                  {t('Configure filters to see preview')}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Button 
              onClick={handleSaveReport} 
              className="w-full flex items-center gap-2"
              disabled={!title.trim()}
            >
              <Save className="h-4 w-4" />
              {editingReport ? t('Update Report') : t('Save Report')}
            </Button>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExportReport('pdf')}
                className="flex-1 flex items-center gap-1"
                title={t('Export to PDF (Coming Soon)')}
              >
                <Download className="h-3 w-3" />
                {t('PDF')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExportReport('excel')}
                className="flex-1 flex items-center gap-1"
                title={t('Export to Excel (Coming Soon)')}
              >
                <Download className="h-3 w-3" />
                {t('Excel')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExportReport('word')}
                className="flex-1 flex items-center gap-1"
                title={t('Export to Word (Coming Soon)')}
              >
                <Download className="h-3 w-3" />
                {t('Word')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportBuilder;
