import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, BarChart3 } from 'lucide-react';
import { ReportsDashboard } from './ReportsDashboard';
import { EnhancedSavedReportsList } from './Reports/EnhancedSavedReportsList';
import { ReportBuilder } from './ReportBuilder';
import { ReportView } from './ReportView';
import { ReportSchedulesList } from './ReportSchedulesList';
import { ReportScheduleDialog } from './ReportScheduleDialog';
import { ShareReportDialog } from './Reports/ShareReportDialog';
import { ShareAnalyticsDashboard } from './Reports/ShareAnalyticsDashboard';
import { useSavedReports, SavedReport } from '@/hooks/useSavedReports';

interface ProjectReportsProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

type ViewMode = 'dashboard' | 'list' | 'builder' | 'view' | 'schedules' | 'analytics';

export default function ProjectReports({ project }: ProjectReportsProps) {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [editingReport, setEditingReport] = useState<SavedReport | null>(null);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareReport, setShareReport] = useState<SavedReport | null>(null);
  const [analyticsReport, setAnalyticsReport] = useState<SavedReport | null>(null);
  const { savedReports } = useSavedReports(project.id);

  const handleCreateReport = () => {
    setEditingReport(null);
    setViewMode('builder');
  };

  const handleEditReport = (report: SavedReport) => {
    setEditingReport(report);
    setViewMode('builder');
  };

  const handleViewReport = (report: SavedReport) => {
    setSelectedReport(report);
    setViewMode('view');
  };

  const handleShareReport = (report: SavedReport) => {
    setShareReport(report);
    setShareDialogOpen(true);
  };

  const handleViewAnalytics = (report: SavedReport) => {
    setAnalyticsReport(report);
    setViewMode('analytics');
  };

  const handleBackToDashboard = () => {
    setViewMode('dashboard');
    setSelectedReport(null);
    setEditingReport(null);
    setAnalyticsReport(null);
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedReport(null);
    setEditingReport(null);
    setAnalyticsReport(null);
  };

  return (
    <div className={`space-y-6 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header Actions */}
      {viewMode === 'dashboard' && (
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">
              {t('Reports', 'التقارير')}
            </h2>
            <p className="text-muted-foreground">
              {t('Generate and manage project reports', 'إنشاء وإدارة تقارير المشروع')}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode('schedules')}>
              <Calendar className="h-4 w-4 me-2" />
              {t('Schedules', 'الجداول')}
            </Button>
            <Button variant="outline" onClick={() => setViewMode('list')}>
              {t('View All Reports', 'عرض جميع التقارير')}
            </Button>
            <Button onClick={handleCreateReport}>
              <Plus className="h-4 w-4 me-2" />
              {t('Create Report', 'إنشاء تقرير')}
            </Button>
          </div>
        </div>
      )}

      {/* Render appropriate view based on mode */}
      {viewMode === 'dashboard' && (
        <ReportsDashboard 
          projectId={project.id}
          onOpenReportBuilder={handleCreateReport}
          onOpenSavedReports={() => setViewMode('list')}
        />
      )}

      {viewMode === 'list' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Button variant="ghost" onClick={handleBackToDashboard}>
              {isRTL ? '→ العودة إلى لوحة التحكم' : '← Back to Dashboard'}
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setViewMode('schedules')}>
                <Calendar className="h-4 w-4 me-2" />
                {t('Schedules', 'الجداول')}
              </Button>
              <Button onClick={handleCreateReport}>
                <Plus className="h-4 w-4 me-2" />
                {t('Create Report', 'إنشاء تقرير')}
              </Button>
            </div>
          </div>
          <EnhancedSavedReportsList
            projectId={project.id}
            onViewReport={handleViewReport}
            onEditReport={handleEditReport}
            onShareReport={handleShareReport}
            onViewAnalytics={handleViewAnalytics}
          />
        </div>
      )}

      {viewMode === 'builder' && (
        <ReportBuilder
          projectId={project.id}
          editingReport={editingReport}
          onClose={handleBackToList}
        />
      )}

      {viewMode === 'view' && selectedReport && (
        <ReportView
          report={selectedReport}
          onBack={handleBackToList}
        />
      )}

      {viewMode === 'analytics' && analyticsReport && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Button variant="ghost" onClick={handleBackToList}>
              {isRTL ? '→ العودة إلى التقارير' : '← Back to Reports'}
            </Button>
            <div>
              <h2 className="text-xl font-semibold">{analyticsReport.title}</h2>
              <p className="text-sm text-muted-foreground">
                {t('Share Analytics', 'تحليلات المشاركة')}
              </p>
            </div>
          </div>
          <ShareAnalyticsDashboard reportId={analyticsReport.id} />
        </div>
      )}

      {viewMode === 'schedules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Button variant="ghost" onClick={handleBackToDashboard}>
              {isRTL ? '→ العودة إلى لوحة التحكم' : '← Back to Dashboard'}
            </Button>
            <Button onClick={() => setScheduleDialogOpen(true)}>
              <Plus className="h-4 w-4 me-2" />
              {t('New Schedule', 'جدول جديد')}
            </Button>
          </div>
          <ReportSchedulesList projectId={project.id} />
        </div>
      )}

      <ReportScheduleDialog
        open={scheduleDialogOpen}
        onOpenChange={setScheduleDialogOpen}
        projectId={project.id}
      />

      <ShareReportDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        report={shareReport}
      />
    </div>
  );
}