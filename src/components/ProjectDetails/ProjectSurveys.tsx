import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, FileText, Users, BarChart3, Download, Search, Eye, Settings, Sparkles, Play, Pause } from 'lucide-react';
import { useSurveys, CreateSurveyData } from '@/hooks/useSurveys';
import SurveyBuilder from './SurveyBuilder';
import SurveyResponses from './SurveyResponses';
import SurveyResponseForm from './SurveyResponseForm';

interface ProjectSurveysProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

export default function ProjectSurveys({ project }: ProjectSurveysProps) {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'list' | 'builder' | 'responses' | 'submit'>('list');

  const { surveys, isLoading, createSurvey, updateSurvey, deleteSurvey } = useSurveys(project.id);

  const filteredSurveys = surveys.filter(survey => {
    const matchesSearch = survey.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         survey.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || survey.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateSurvey = (data: CreateSurveyData) => {
    createSurvey.mutate(data);
    setIsCreateDialogOpen(false);
  };

  const handleEditSurvey = (surveyId: string) => {
    setSelectedSurveyId(surveyId);
    setActiveView('builder');
  };

  const handleViewResponses = (surveyId: string) => {
    setSelectedSurveyId(surveyId);
    setActiveView('responses');
  };

  const handleTestSurvey = (surveyId: string) => {
    setSelectedSurveyId(surveyId);
    setActiveView('submit');
  };

  const handleBackToList = () => {
    setActiveView('list');
    setSelectedSurveyId(null);
  };

  const handlePublishSurvey = (surveyId: string) => {
    updateSurvey.mutate({ 
      surveyId, 
      updates: { status: 'published' } 
    });
  };

  const handleCloseSurvey = (surveyId: string) => {
    updateSurvey.mutate({ 
      surveyId, 
      updates: { status: 'closed' } 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'closed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'draft':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    if (language === 'en') {
      return status === 'published' ? 'Published' : 
             status === 'closed' ? 'Closed' :
             status === 'draft' ? 'Draft' : status;
    }
    switch (status) {
      case 'published': return 'منشور';
      case 'closed': return 'مغلق';
      case 'draft': return 'مسودة';
      default: return status;
    }
  };

  if (activeView === 'builder' && selectedSurveyId) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={handleBackToList}>
          ← {language === 'en' ? 'Back to Surveys' : 'العودة إلى الاستطلاعات'}
        </Button>
        <SurveyBuilder surveyId={selectedSurveyId} />
      </div>
    );
  }

  if (activeView === 'responses' && selectedSurveyId) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={handleBackToList}>
          ← {language === 'en' ? 'Back to Surveys' : 'العودة إلى الاستطلاعات'}
        </Button>
        <SurveyResponses surveyId={selectedSurveyId} />
      </div>
    );
  }

  if (activeView === 'submit' && selectedSurveyId) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={handleBackToList}>
          ← {language === 'en' ? 'Back to Surveys' : 'العودة إلى الاستطلاعات'}
        </Button>
        <SurveyResponseForm surveyId={selectedSurveyId} onComplete={handleBackToList} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg"></div>
          ))}
        </div>
        <div className="h-96 bg-muted rounded-lg"></div>
      </div>
    );
  }

  // Calculate statistics
  const totalSurveys = surveys.length;
  const publishedSurveys = surveys.filter(s => s.status === 'published').length;
  const draftSurveys = surveys.filter(s => s.status === 'draft').length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Surveys' : 'إجمالي الاستطلاعات'}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSurveys}</div>
            <p className="text-xs text-muted-foreground">
              {publishedSurveys} {language === 'en' ? 'published' : 'منشور'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Published' : 'المنشورة'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{publishedSurveys}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active surveys' : 'الاستطلاعات النشطة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Drafts' : 'المسودات'}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{draftSurveys}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Work in progress' : 'قيد العمل'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Response Rate' : 'معدل الاستجابة'}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Coming soon' : 'قريباً'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI Assistant Banner */}
      <Card className="border-dashed border-2 border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {language === 'en' ? 'AI Survey Assistant' : 'مساعد الاستطلاع الذكي'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            {language === 'en' 
              ? 'Generate comprehensive surveys automatically based on your project indicators, logframe, and beneficiary data.'
              : 'توليد استطلاعات شاملة تلقائياً بناءً على مؤشرات مشروعك والإطار المنطقي وبيانات المستفيدين.'
            }
          </p>
          <Button variant="outline" size="sm" disabled>
            <Sparkles className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Generate Survey (Coming Soon)' : 'توليد الاستطلاع (قريباً)'}
          </Button>
        </CardContent>
      </Card>

      {/* Actions and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={language === 'en' ? 'Search surveys...' : 'البحث في الاستطلاعات...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={language === 'en' ? 'Filter by status' : 'تصفية حسب الحالة'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === 'en' ? 'All Status' : 'جميع الحالات'}</SelectItem>
              <SelectItem value="draft">{getStatusLabel('draft')}</SelectItem>
              <SelectItem value="published">{getStatusLabel('published')}</SelectItem>
              <SelectItem value="closed">{getStatusLabel('closed')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Create Survey' : 'إنشاء استطلاع'}
        </Button>
      </div>

      {/* Surveys Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Data Collection Surveys' : 'استطلاعات جمع البيانات'}</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredSurveys.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {searchTerm ? 
                  (language === 'en' ? 'No surveys found' : 'لا توجد استطلاعات') :
                  (language === 'en' ? 'No surveys yet' : 'لا توجد استطلاعات بعد')
                }
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ?
                  (language === 'en' ? 'Try adjusting your search terms.' : 'جرب تعديل مصطلحات البحث.') :
                  (language === 'en' ? 'Create your first survey to start collecting data.' : 'أنشئ أول استطلاع لك لبدء جمع البيانات.')
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Create First Survey' : 'إنشاء أول استطلاع'}
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'en' ? 'Survey' : 'الاستطلاع'}</TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Created' : 'تاريخ الإنشاء'}</TableHead>
                    <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSurveys.map((survey) => (
                    <TableRow key={survey.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{survey.title}</div>
                          {survey.description && (
                            <div className="text-sm text-muted-foreground max-w-xs truncate">
                              {survey.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(survey.status)}>
                          {getStatusLabel(survey.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(survey.created_at).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditSurvey(survey.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestSurvey(survey.id)}
                            title={language === 'en' ? 'Test Survey' : 'اختبار الاستطلاع'}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          
                          {survey.status === 'published' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewResponses(survey.id)}
                            >
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                          )}

                          {survey.status === 'draft' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePublishSurvey(survey.id)}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          )}

                          {survey.status === 'published' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCloseSurvey(survey.id)}
                            >
                              <Pause className="h-4 w-4" />
                            </Button>
                          )}

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {language === 'en' ? 'Delete Survey' : 'حذف الاستطلاع'}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {language === 'en'
                                    ? 'Are you sure you want to delete this survey? This action cannot be undone and will also delete all responses.'
                                    : 'هل أنت متأكد من حذف هذا الاستطلاع؟ لا يمكن التراجع عن هذا الإجراء وسيتم حذف جميع الاستجابات أيضاً.'
                                  }
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {language === 'en' ? 'Cancel' : 'إلغاء'}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteSurvey.mutate(survey.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  {language === 'en' ? 'Delete' : 'حذف'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Survey Dialog */}
      <CreateSurveyDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSubmit={handleCreateSurvey}
        isLoading={createSurvey.isPending}
        language={language}
        projectId={project.id}
      />
    </div>
  );
}

interface CreateSurveyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSurveyData) => void;
  isLoading?: boolean;
  language: string;
  projectId: string;
}

function CreateSurveyDialog({ isOpen, onClose, onSubmit, isLoading, language, projectId }: CreateSurveyDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      project_id: projectId
    });

    setTitle('');
    setDescription('');
    onClose();
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Create New Survey' : 'إنشاء استطلاع جديد'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Create a new data collection survey for your project.'
              : 'إنشاء استطلاع جديد لجمع البيانات لمشروعك.'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">
              {language === 'en' ? 'Survey Title' : 'عنوان الاستطلاع'}
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'en' ? 'Enter survey title...' : 'أدخل عنوان الاستطلاع...'}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              {language === 'en' ? 'Description (Optional)' : 'الوصف (اختياري)'}
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={language === 'en' ? 'Describe the purpose of this survey...' : 'اشرح الهدف من هذا الاستطلاع...'}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={isLoading || !title.trim()}>
              {isLoading 
                ? (language === 'en' ? 'Creating...' : 'جاري الإنشاء...')
                : (language === 'en' ? 'Create Survey' : 'إنشاء الاستطلاع')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}