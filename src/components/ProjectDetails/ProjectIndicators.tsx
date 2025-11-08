import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Target, TrendingUp, Bot, Search, Upload, RefreshCw, Filter } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useIndicators, type Indicator } from '@/hooks/useIndicators';
import IndicatorForm from './IndicatorForm';
import BulkUploadIndicatorsDialog from './BulkUploadIndicatorsDialog';
interface ProjectIndicatorsProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

export default function ProjectIndicators({ project }: ProjectIndicatorsProps) {
  const { language } = useLanguage();
  const { 
    indicators, 
    isLoading, 
    error, 
    createIndicator, 
    updateIndicator, 
    deleteIndicator 
  } = useIndicators(project.id);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [showOnlyAutoCalculate, setShowOnlyAutoCalculate] = useState(false);
  const [selectedIndicator, setSelectedIndicator] = useState<Indicator | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showBulkUpload, setShowBulkUpload] = useState(false);

  const filteredIndicators = indicators.filter(indicator => {
    const matchesSearch = indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (indicator.sdg_indicator && indicator.sdg_indicator.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (indicator.iris_indicator && indicator.iris_indicator.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (indicator.esg_indicator && indicator.esg_indicator.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSource = sourceFilter === 'all' || (indicator as any).source_library === sourceFilter;
    const matchesAutoCalculate = !showOnlyAutoCalculate || indicator.auto_calculate === true;
    return matchesSearch && matchesSource && matchesAutoCalculate;
  });

  const getProgressPercentage = (actual: string, target: string, type: string) => {
    if (type === 'qualitative' || type === 'text') return 0;
    
    const actualNum = parseFloat(actual.replace(/[^\d.-]/g, ''));
    const targetNum = parseFloat(target.replace(/[^\d.-]/g, ''));
    
    if (isNaN(actualNum) || isNaN(targetNum) || targetNum === 0) return 0;
    
    return Math.min(100, (actualNum / targetNum) * 100);
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'sdg':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'iris':
        return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300';
      case 'esg':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'numeric':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'percentage':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'qualitative':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'text':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const handleAdd = () => {
    setSelectedIndicator(null);
    setIsFormOpen(true);
  };

  const handleEdit = (indicator: Indicator) => {
    setSelectedIndicator(indicator);
    setIsFormOpen(true);
  };

  const handleSave = async (data: any) => {
    try {
      if (selectedIndicator) {
        await updateIndicator.mutateAsync({ 
          id: selectedIndicator.id, 
          ...data 
        });
      } else {
        await createIndicator.mutateAsync(data);
      }
      setIsFormOpen(false);
      setSelectedIndicator(null);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteConfirmId) {
      await deleteIndicator.mutateAsync(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const handleBulkUpload = async (indicators: Partial<Indicator>[]) => {
    for (const indicator of indicators) {
      await createIndicator.mutateAsync(indicator as any);
    }
  };

  // Calculate summary statistics
  const totalIndicators = indicators.length;
  const averageProgress = totalIndicators > 0 ? indicators.reduce((sum, indicator) => {
    return sum + getProgressPercentage(indicator.actual_value || '0', indicator.target_value, indicator.type);
  }, 0) / totalIndicators : 0;

  const onTrackCount = indicators.filter(i => 
    getProgressPercentage(i.actual_value || '0', i.target_value, i.type) >= 75
  ).length;

  const behindTargetCount = indicators.filter(i => 
    getProgressPercentage(i.actual_value || '0', i.target_value, i.type) < 50
  ).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-[100px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-[60px]" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[150px]" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[400px] w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground">
            {language === 'en' ? 'Failed to load indicators' : 'فشل في تحميل المؤشرات'}
          </p>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="mt-2"
          >
            {language === 'en' ? 'Retry' : 'إعادة المحاولة'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Indicators' : 'إجمالي المؤشرات'}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIndicators}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active indicators' : 'مؤشرات نشطة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Average Progress' : 'متوسط التقدم'}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(averageProgress)}%</div>
            <Progress value={averageProgress} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'On Track' : 'على المسار الصحيح'}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {onTrackCount}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Indicators ≥75%' : 'مؤشرات ≥75%'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Behind Target' : 'متأخر عن الهدف'}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {behindTargetCount}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Indicators <50%' : 'مؤشرات <50%'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={language === 'en' ? 'Search indicators...' : 'البحث في المؤشرات...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={language === 'en' ? 'Filter by source' : 'تصفية حسب المصدر'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === 'en' ? 'All Sources' : 'جميع المصادر'}</SelectItem>
              <SelectItem value="sdg">SDGs</SelectItem>
              <SelectItem value="iris">IRIS+</SelectItem>
              <SelectItem value="esg">ESG</SelectItem>
              <SelectItem value="custom">{language === 'en' ? 'Custom' : 'مخصص'}</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center space-x-2 px-3 py-2 border rounded-md bg-background">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Switch
              id="auto-calculate-filter"
              checked={showOnlyAutoCalculate}
              onCheckedChange={setShowOnlyAutoCalculate}
            />
            <Label htmlFor="auto-calculate-filter" className="text-sm cursor-pointer">
              {language === 'en' ? 'Auto-calculate only' : 'تلقائي فقط'}
            </Label>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAIDialog(true)}>
            <Bot className="h-4 w-4 mr-2" />
            {language === 'en' ? 'AI Suggestions' : 'اقتراحات الذكي'}
          </Button>
          <Button variant="outline" onClick={() => setShowBulkUpload(true)}>
            <Upload className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Bulk Upload' : 'تحميل جماعي'}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Add Indicator' : 'إضافة مؤشر'}
          </Button>
        </div>
      </div>

      {/* Indicators Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Project Indicators' : 'مؤشرات المشروع'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Indicator Name' : 'اسم المؤشر'}</TableHead>
                  <TableHead>{language === 'en' ? 'Format' : 'التنسيق'}</TableHead>
                  <TableHead>{language === 'en' ? 'Target' : 'الهدف'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actual' : 'الفعلي'}</TableHead>
                  <TableHead>{language === 'en' ? 'Progress' : 'التقدم'}</TableHead>
                  <TableHead>{language === 'en' ? 'Source Library' : 'مكتبة المصدر'}</TableHead>
                  <TableHead>{language === 'en' ? 'Calculation Type' : 'نوع الحساب'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIndicators.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {language === 'en' 
                          ? 'No indicators found. Add your first indicator to get started.'
                          : 'لم يتم العثور على مؤشرات. أضف مؤشرك الأول للبدء.'
                        }
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredIndicators.map((indicator) => {
                    const progress = getProgressPercentage(indicator.actual_value || '0', indicator.target_value, indicator.type);
                    const showProgress = indicator.type === 'numeric' || indicator.type === 'percentage';
                    
                    return (
                      <TableRow key={indicator.id}>
                        <TableCell className="font-medium max-w-xs">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{indicator.name}</span>
                              {indicator.auto_calculate && (
                                <Badge variant="secondary" className="text-xs">
                                  <RefreshCw className="h-3 w-3 mr-1" />
                                  {language === 'en' ? 'Auto' : 'تلقائي'}
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {language === 'en' ? 'Updated' : 'محدث'}: {new Date(indicator.updated_at).toLocaleDateString()}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getTypeColor(indicator.type)}>
                            {language === 'en' ? indicator.type : 
                             indicator.type === 'numeric' ? 'رقمي' :
                             indicator.type === 'percentage' ? 'نسبة مئوية' :
                             indicator.type === 'qualitative' ? 'نوعي' : 'نص'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {indicator.target_value} {indicator.unit}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {indicator.actual_value || '-'} {indicator.actual_value ? indicator.unit : ''}
                        </TableCell>
                        <TableCell>
                          {showProgress ? (
                            <div className="space-y-1">
                              <Progress value={progress} className="h-2" />
                              <div className="text-xs text-center">{Math.round(progress)}%</div>
                            </div>
                          ) : (
                            <div className="text-xs text-muted-foreground">
                              {language === 'en' ? 'N/A' : 'غير متاح'}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>
                            <Badge className={getSourceColor((indicator as any).source_library || 'custom')}>
                              {((indicator as any).source_library || 'custom').toUpperCase()}
                            </Badge>
                            {(indicator.sdg_indicator || indicator.iris_indicator || indicator.esg_indicator) && (
                              <div className="text-xs text-muted-foreground mt-1">
                                {indicator.sdg_indicator || indicator.iris_indicator || indicator.esg_indicator}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm capitalize">
                            {language === 'en' ? ((indicator as any).calculation_type || 'sum') : 
                             ((indicator as any).calculation_type || 'sum') === 'sum' ? 'مجموع' :
                             (indicator as any).calculation_type === 'average' ? 'متوسط' :
                             (indicator as any).calculation_type === 'median' ? 'وسيط' : 'آخر نتيجة'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(indicator as Indicator)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteConfirmId(indicator.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Indicator Form Dialog */}
      <IndicatorForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        indicator={selectedIndicator}
        onSave={handleSave}
        isLoading={createIndicator.isPending || updateIndicator.isPending}
        projectId={project.id}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Delete Indicator' : 'حذف المؤشر'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en' 
                ? 'Are you sure you want to delete this indicator? This action cannot be undone.'
                : 'هل أنت متأكد من أنك تريد حذف هذا المؤشر؟ لا يمكن التراجع عن هذا الإجراء.'
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              {language === 'en' ? 'Delete' : 'حذف'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AI Suggestions Dialog */}
      <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              {language === 'en' ? 'AI Indicator Suggestions' : 'اقتراحات المؤشرات بالذكاء الاصطناعي'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Based on your project type and goals, here are recommended indicators from SDG, IRIS+, and ESG frameworks.'
                : 'بناءً على نوع مشروعك وأهدافك، إليك المؤشرات الموصى بها من أطر SDG و IRIS+ و ESG.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Demo AI suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'en' ? 'Recommended for Your Project' : 'موصى به لمشروعك'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <div className="font-medium">Completion rate of primary education</div>
                    <div className="text-sm text-muted-foreground">SDG 4.1.2 | Percentage</div>
                  </div>
                  <Button size="sm" onClick={() => {
                    setSelectedIndicator(null);
                    setIsFormOpen(true);
                    setShowAIDialog(false);
                  }}>
                    {language === 'en' ? 'Add' : 'إضافة'}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <div className="font-medium">Gender parity in education</div>
                    <div className="text-sm text-muted-foreground">SDG 4.5.1 | Ratio</div>
                  </div>
                  <Button size="sm" onClick={() => {
                    setSelectedIndicator(null);
                    setIsFormOpen(true);
                    setShowAIDialog(false);
                  }}>
                    {language === 'en' ? 'Add' : 'إضافة'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setShowAIDialog(false)}>
              {language === 'en' ? 'Close' : 'إغلاق'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Upload Dialog */}
      <BulkUploadIndicatorsDialog
        open={showBulkUpload}
        onOpenChange={setShowBulkUpload}
        onUpload={handleBulkUpload}
      />
    </div>
  );
}