import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSavedReports, SavedReport } from '@/hooks/useSavedReports';
import { ReportStatusBadge } from './ReportStatusBadge';
import { format } from 'date-fns';
import { 
  Edit, Trash2, FileText, Search, Download, Eye, Loader2, 
  MoreVertical, Star, StarOff, Share2, Grid, List, Filter,
  Calendar, BarChart3
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface EnhancedSavedReportsListProps {
  projectId: string;
  onEditReport: (report: SavedReport) => void;
  onViewReport: (report: SavedReport) => void;
  onShareReport: (report: SavedReport) => void;
  onViewAnalytics: (report: SavedReport) => void;
}

type ViewMode = 'list' | 'grid';
type FilterStatus = 'all' | 'draft' | 'pending_review' | 'approved' | 'published';

export const EnhancedSavedReportsList = ({ 
  projectId, 
  onEditReport, 
  onViewReport,
  onShareReport,
  onViewAnalytics 
}: EnhancedSavedReportsListProps) => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  
  const { savedReports, isLoading, deleteSavedReport, updateSavedReport } = useSavedReports(projectId);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<SavedReport | null>(null);

  const filteredReports = savedReports.filter(report => {
    const matchesSearch = 
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || (report as any).status === filterStatus;
    const matchesFavorite = !showFavoritesOnly || (report as any).is_favorite;
    
    return matchesSearch && matchesStatus && matchesFavorite;
  });

  const handleDeleteClick = (report: SavedReport) => {
    setReportToDelete(report);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (reportToDelete) {
      try {
        await deleteSavedReport.mutateAsync(reportToDelete.id);
        setDeleteDialogOpen(false);
        setReportToDelete(null);
      } catch (error) {
        console.error('Failed to delete report:', error);
      }
    }
  };

  const handleToggleFavorite = async (report: SavedReport) => {
    const currentFavorite = (report as any).is_favorite || false;
    try {
      await updateSavedReport.mutateAsync({
        id: report.id,
        is_favorite: !currentFavorite,
      } as any);
      toast.success(currentFavorite 
        ? t('Removed from favorites', 'تمت الإزالة من المفضلة')
        : t('Added to favorites', 'تمت الإضافة إلى المفضلة')
      );
    } catch (error) {
      toast.error(t('Failed to update favorite', 'فشل تحديث المفضلة'));
    }
  };

  const handleUpdateStatus = async (report: SavedReport, newStatus: string) => {
    try {
      await updateSavedReport.mutateAsync({
        id: report.id,
        status: newStatus,
      } as any);
      toast.success(t('Status updated', 'تم تحديث الحالة'));
    } catch (error) {
      toast.error(t('Failed to update status', 'فشل تحديث الحالة'));
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('Saved Reports', 'التقارير المحفوظة')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 w-4" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-4 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="text-base">{t('Saved Reports', 'التقارير المحفوظة')}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {filteredReports.length} {t('reports', 'تقرير')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showFavoritesOnly ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              >
                <Star className={cn('h-4 w-4', isRTL ? 'ml-1' : 'mr-1', showFavoritesOnly && 'fill-current')} />
                {t('Favorites', 'المفضلة')}
              </Button>
              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="rounded-e-none"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="rounded-s-none"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <div className="relative flex-1">
              <Search className={cn('absolute top-3 h-4 w-4 text-muted-foreground', isRTL ? 'right-3' : 'left-3')} />
              <Input
                placeholder={t('Search reports...', 'البحث في التقارير...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={isRTL ? 'pr-10' : 'pl-10'}
              />
            </div>
            <Tabs value={filterStatus} onValueChange={(v) => setFilterStatus(v as FilterStatus)}>
              <TabsList>
                <TabsTrigger value="all">{t('All', 'الكل')}</TabsTrigger>
                <TabsTrigger value="draft">{t('Draft', 'مسودة')}</TabsTrigger>
                <TabsTrigger value="approved">{t('Approved', 'موافق')}</TabsTrigger>
                <TabsTrigger value="published">{t('Published', 'منشور')}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>

        <CardContent>
          {filteredReports.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{searchTerm ? t('No reports found', 'لا توجد تقارير') : t('No saved reports yet', 'لا توجد تقارير محفوظة')}</p>
            </div>
          ) : viewMode === 'list' ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8"></TableHead>
                    <TableHead className="text-start">{t('Title', 'العنوان')}</TableHead>
                    <TableHead className="text-start">{t('Status', 'الحالة')}</TableHead>
                    <TableHead className="text-start">{t('Created', 'أُنشئ')}</TableHead>
                    <TableHead className="text-end">{t('Actions', 'الإجراءات')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleToggleFavorite(report)}
                        >
                          <Star className={cn(
                            'h-4 w-4',
                            (report as any).is_favorite && 'fill-yellow-400 text-yellow-400'
                          )} />
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{report.title}</p>
                          <p className="text-sm text-muted-foreground truncate max-w-xs">
                            {report.description || t('No description', 'بدون وصف')}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <ReportStatusBadge status={(report as any).status || 'draft'} />
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {format(new Date(report.created_at), 'PP')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => onViewReport(report)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => onShareReport(report)}>
                            <Share2 className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => onEditReport(report)}>
                                <Edit className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                                {t('Edit', 'تحرير')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => onViewAnalytics(report)}>
                                <BarChart3 className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                                {t('Analytics', 'التحليلات')}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleUpdateStatus(report, 'draft')}>
                                {t('Set as Draft', 'تعيين كمسودة')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleUpdateStatus(report, 'pending_review')}>
                                {t('Submit for Review', 'إرسال للمراجعة')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleUpdateStatus(report, 'approved')}>
                                {t('Approve', 'الموافقة')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleUpdateStatus(report, 'published')}>
                                {t('Publish', 'نشر')}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleDeleteClick(report)}
                                className="text-destructive"
                              >
                                <Trash2 className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                                {t('Delete', 'حذف')}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            // Grid View
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReports.map((report) => (
                <Card key={report.id} className="relative group hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <ReportStatusBadge status={(report as any).status || 'draft'} />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handleToggleFavorite(report)}
                      >
                        <Star className={cn(
                          'h-4 w-4',
                          (report as any).is_favorite && 'fill-yellow-400 text-yellow-400'
                        )} />
                      </Button>
                    </div>
                    
                    <h3 className="font-semibold mb-1 line-clamp-1">{report.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {report.description || t('No description', 'بدون وصف')}
                    </p>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(report.created_at), 'PP')}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button size="sm" className="flex-1" onClick={() => onViewReport(report)}>
                        <Eye className={cn('h-4 w-4', isRTL ? 'ml-1' : 'mr-1')} />
                        {t('View', 'عرض')}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => onShareReport(report)}>
                        <Share2 className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="outline">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEditReport(report)}>
                            <Edit className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                            {t('Edit', 'تحرير')}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onViewAnalytics(report)}>
                            <BarChart3 className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                            {t('Analytics', 'التحليلات')}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDeleteClick(report)}
                            className="text-destructive"
                          >
                            <Trash2 className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                            {t('Delete', 'حذف')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Report', 'حذف التقرير')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Are you sure you want to delete this report? This action cannot be undone.', 
                'هل أنت متأكد أنك تريد حذف هذا التقرير؟ لا يمكن التراجع عن هذا الإجراء.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel', 'إلغاء')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              disabled={deleteSavedReport.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteSavedReport.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('Deleting...', 'جاري الحذف...')}
                </>
              ) : (
                t('Delete', 'حذف')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};