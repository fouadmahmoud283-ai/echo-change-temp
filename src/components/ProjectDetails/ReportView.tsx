import { useState } from 'react';
import { invokeFn } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReportData } from '@/hooks/useReportData';
import { SavedReport } from '@/hooks/useSavedReports';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Download, ArrowLeft, Calendar, Users, Target, FileText, Sparkles, DollarSign, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getTranslation, formatNumber, formatDateRTL } from '@/translations/reports';
import { ReportLogframeSection } from './ReportLogframeSection';

interface ReportViewProps {
  report: SavedReport;
  onBack: () => void;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

export const ReportView = ({ report, onBack }: ReportViewProps) => {
  const { language } = useLanguage();
  const t = (key: string) => getTranslation(key, language);
  const isRTL = language === 'ar';
  const { data: reportData, isLoading, error } = useReportData(report.project_id, report.filters);
  const [aiNarrative, setAiNarrative] = useState(report.ai_narrative || '');
  const queryClient = useQueryClient();

  const generateNarrative = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('generate-report-narrative', {
        body: { reportData }
      });

      if (error) throw error;
      return data.narrative;
    },
    onSuccess: async (narrative) => {
      setAiNarrative(narrative);
      
      // Save to database
      const { error } = await supabase
        .from('saved_reports')
        .update({ ai_narrative: narrative })
        .eq('id', report.id);

      if (error) {
        console.error('Error saving narrative:', error);
      } else {
        queryClient.invalidateQueries({ queryKey: ['savedReports', report.project_id] });
        toast.success(t('AI narrative generated'));
      }
    },
    onError: (error) => {
      console.error('Error generating narrative:', error);
      toast.error(t('Failed to generate narrative'));
    },
  });

  const handleExport = async (format: 'pdf' | 'excel' | 'word') => {
    if (format === 'pdf') {
      // Implement browser print as a temporary solution
      toast.info(t('Opening print dialog...'));
      setTimeout(() => {
        window.print();
      }, 500);
    } else {
      toast.info(
        `Export to ${format.toUpperCase()} is coming soon! Please use the Print option for PDF export.`,
        { duration: 5000 }
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-64" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-12 w-12 mb-4" />
                <Skeleton className="h-6 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    console.error('Report data loading error:', error);
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <div>
              <h3 className="font-semibold text-lg">{t('Error Loading Report')}</h3>
              <p className="text-muted-foreground">{t('Unable to load report data. Please try again.')}</p>
              {error instanceof Error && (
                <details className="mt-4 text-left">
                  <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                    {t('Show error details')}
                  </summary>
                  <pre className="mt-2 p-3 bg-muted rounded text-xs overflow-auto">
                    {error.message}
                  </pre>
                </details>
              )}
            </div>
            <Button onClick={onBack}>{t('Go Back')}</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!reportData) return null;

  const avgProgress = reportData.indicators.length > 0
    ? Math.round(reportData.indicators.reduce((sum, ind) => sum + ind.progress, 0) / reportData.indicators.length)
    : 0;

  return (
    <div id="report-content" className={`space-y-6 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Report Header */}
      <div className="flex justify-between items-start">
        <div>
          <Button variant="ghost" onClick={onBack} className="mb-4 flex items-center gap-2">
            {isRTL ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
            {t('Back to Reports')}
          </Button>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">{report.title}</h1>
            {report.description && (
              <p className="text-muted-foreground">{report.description}</p>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className={isRTL ? 'h-4 w-4 ml-1' : 'h-4 w-4 mr-1'} />
                {formatDateRTL(new Date(report.created_at), language)}
              </div>
              {report.filters.dateRange?.from && (
                <div className="flex items-center gap-1">
                  <span>{t('Data from:')}</span>
                  <span>{formatDateRTL(new Date(report.filters.dateRange.from), language)}</span>
                  {report.filters.dateRange.to && (
                    <>
                      <span>{t('to')}</span>
                      <span>{formatDateRTL(new Date(report.filters.dateRange.to), language)}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => generateNarrative.mutate()}
            disabled={generateNarrative.isPending}
            className="flex items-center gap-2"
          >
            {generateNarrative.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {t('Generate AI Summary')}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                {t('Export')}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                <FileText className={`h-4 w-4 text-red-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {t('Print as PDF')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')} disabled>
                <FileText className={`h-4 w-4 text-green-600 opacity-50 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {t('Export as Excel (Coming Soon)')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('word')} disabled>
                <FileText className={`h-4 w-4 text-blue-600 opacity-50 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {t('Export as Word (Coming Soon)')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* AI Narrative Section */}
      {aiNarrative && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {t('AI-Generated Executive Summary')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {aiNarrative}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-6">
            <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{formatNumber(reportData.beneficiaries.total, language)}</p>
                <p className="text-sm text-muted-foreground">{t('Total Beneficiaries')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5">
          <CardContent className="p-6">
            <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
              <Target className="h-8 w-8 text-secondary" />
              <div>
                <p className="text-2xl font-bold">{formatNumber(reportData.indicators.length, language)}</p>
                <p className="text-sm text-muted-foreground">{t('Indicators')}</p>
                <div className="mt-2">
                  <Progress value={avgProgress} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">{formatNumber(avgProgress, language)}% {t('Average Progress')}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/10 to-accent/5">
          <CardContent className="p-6">
            <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
              <FileText className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{formatNumber(reportData.surveys.responses, language)}</p>
                <p className="text-sm text-muted-foreground">{t('Survey Responses')}</p>
                <p className="text-xs text-muted-foreground">
                  {formatNumber(reportData.surveys.completionRate, language)}% {t('Completion Rate')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-muted/10 to-muted/5">
          <CardContent className="p-6">
            <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
              <Users className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{formatNumber(reportData.team.total, language)}</p>
                <p className="text-sm text-muted-foreground">{t('Team Members')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Overview */}
      <Card>
        <CardHeader>
          <CardTitle>{t('Project Overview')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold mb-3">{t('Project Details')}</h4>
              <div className="space-y-2 text-sm">
                <div><span className="font-medium">{t('Status')}:</span> <Badge>{reportData.project.status}</Badge></div>
                <div><span className="font-medium">{t('Start Date')}:</span> {formatDateRTL(new Date(reportData.project.start_date), language)}</div>
                <div><span className="font-medium">{t('End Date')}:</span> {formatDateRTL(new Date(reportData.project.end_date), language)}</div>
                {reportData.project.budget && (
                  <div><span className="font-medium">{t('Budget')}:</span> {formatNumber(reportData.project.budget, language)} {reportData.project.currency}</div>
                )}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">{t('Logframe Elements')}</h4>
              <div className="space-y-2 text-sm">
                <div>{t('Goals')}: {formatNumber(reportData.logframe.summary.goals, language)}</div>
                <div>{t('Outcomes')}: {formatNumber(reportData.logframe.summary.outcomes, language)}</div>
                <div>{t('Outputs')}: {formatNumber(reportData.logframe.summary.outputs, language)}</div>
                <div>{t('Activities')}: {formatNumber(reportData.logframe.summary.activities, language)}</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">{t('Data Collection')}</h4>
              <div className="space-y-2 text-sm">
                <div>{t('Active Surveys')}: {formatNumber(reportData.surveys.total, language)}</div>
                <div>{t('Total Responses')}: {formatNumber(reportData.surveys.responses, language)}</div>
                <div>{t('Completion Rate')}: {formatNumber(reportData.surveys.completionRate, language)}%</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logframe Structure Section */}
      <ReportLogframeSection logframe={reportData.logframe} language={language} />

      {/* Financial Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            {t('Financial Overview')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">{t('Total Budget')}</p>
              <p className="text-2xl font-bold">
                {formatNumber(reportData.financials.totalBudget, language)} {reportData.project.currency}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('Total Expenses')}</p>
              <p className="text-2xl font-bold text-red-600">
                {formatNumber(reportData.financials.totalExpenses, language)} {reportData.project.currency}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('Total Income')}</p>
              <p className="text-2xl font-bold text-green-600">
                {formatNumber(reportData.financials.totalIncome, language)} {reportData.project.currency}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('Remaining Budget')}</p>
              <p className="text-2xl font-bold">
                {formatNumber(reportData.financials.remainingBudget, language)} {reportData.project.currency}
              </p>
              <Progress value={reportData.financials.budgetUtilization} className="h-2 mt-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {formatNumber(Number(reportData.financials.budgetUtilization.toFixed(1)), language)}% {t('utilized')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Financial Trend */}
        {reportData.financials.monthlyTrend.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Monthly Financial Trend')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={reportData.financials.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="expenses" stroke="hsl(var(--destructive))" name={t('Expenses')} />
                  <Line type="monotone" dataKey="income" stroke="hsl(var(--primary))" name={t('Income')} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Expenses by Category */}
        {reportData.financials.expensesByCategory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Expenses by Category')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.financials.expensesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="amount"
                    nameKey="category"
                  >
                    {reportData.financials.expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Beneficiaries by Category */}
        {reportData.beneficiaries.byCategory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Beneficiaries by Category')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.beneficiaries.byCategory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Team Composition */}
        {reportData.team.byRole.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('Team Composition')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.team.byRole}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ role, percent }) => `${role} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="role"
                  >
                    {reportData.team.byRole.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Indicators Progress Table */}
      {reportData.indicators.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('Indicators Performance')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('Indicator')}</TableHead>
                    <TableHead>{t('Type')}</TableHead>
                    <TableHead>{t('Target')}</TableHead>
                    <TableHead>{t('Actual')}</TableHead>
                    <TableHead>{t('Progress')}</TableHead>
                    <TableHead>{t('Status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.indicators.map((indicator) => (
                    <TableRow key={indicator.id}>
                      <TableCell className="font-medium">{indicator.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{indicator.type}</Badge>
                      </TableCell>
                      <TableCell>{indicator.target_value} {indicator.unit}</TableCell>
                      <TableCell>{indicator.actual_value} {indicator.unit}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={indicator.progress} className="w-16 h-2" />
                          <span className="text-sm">{indicator.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            indicator.progress >= 80 ? 'default' : 
                            indicator.progress >= 50 ? 'secondary' : 
                            'destructive'
                          }
                        >
                          {indicator.progress >= 80 ? t('On Track') : 
                           indicator.progress >= 50 ? t('At Risk') : 
                           t('Behind')}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
};