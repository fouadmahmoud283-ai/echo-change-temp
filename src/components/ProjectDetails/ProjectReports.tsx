import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Plus, Calendar } from 'lucide-react';
import { ReportsDashboard } from './ReportsDashboard';
import { SavedReportsList } from './SavedReportsList';
import { ReportBuilder } from './ReportBuilder';
import { ReportView } from './ReportView';
import { ReportSchedulesList } from './ReportSchedulesList';
import { ReportScheduleDialog } from './ReportScheduleDialog';
import { useSavedReports, SavedReport } from '@/hooks/useSavedReports';

interface ProjectReportsProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

type ViewMode = 'dashboard' | 'list' | 'builder' | 'view' | 'schedules';

export default function ProjectReports({ project }: ProjectReportsProps) {
  const { language } = useLanguage();
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [editingReport, setEditingReport] = useState<SavedReport | null>(null);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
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

  const handleBackToDashboard = () => {
    setViewMode('dashboard');
    setSelectedReport(null);
    setEditingReport(null);
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedReport(null);
    setEditingReport(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      {viewMode === 'dashboard' && (
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">
              {language === 'en' ? 'Reports' : 'التقارير'}
            </h2>
            <p className="text-muted-foreground">
              {language === 'en' 
                ? 'Generate and manage project reports'
                : 'إنشاء وإدارة تقارير المشروع'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode('schedules')}>
              <Calendar className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Schedules' : 'الجداول'}
            </Button>
            <Button variant="outline" onClick={() => setViewMode('list')}>
              {language === 'en' ? 'View All Reports' : 'عرض جميع التقارير'}
            </Button>
            <Button onClick={handleCreateReport}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Create Report' : 'إنشاء تقرير'}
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
              {language === 'en' ? '← Back to Dashboard' : '→ العودة إلى لوحة التحكم'}
            </Button>
            <Button onClick={handleCreateReport}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Create Report' : 'إنشاء تقرير'}
            </Button>
          </div>
          <SavedReportsList
            projectId={project.id}
            onViewReport={handleViewReport}
            onEditReport={handleEditReport}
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

      {viewMode === 'schedules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Button variant="ghost" onClick={handleBackToDashboard}>
              {language === 'en' ? '← Back to Dashboard' : '→ العودة إلى لوحة التحكم'}
            </Button>
            <Button onClick={() => setScheduleDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'New Schedule' : 'جدول جديد'}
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
    </div>
  );
}
