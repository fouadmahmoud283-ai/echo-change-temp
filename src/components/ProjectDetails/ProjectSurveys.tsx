import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, FileText, Users, BarChart3, Bot, Search, Play, Pause, Eye } from 'lucide-react';
interface ProjectSurveysProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

interface Survey {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  questions: SurveyQuestion[];
  responses: number;
  targetResponses: number;
  createdDate: string;
  lastModified: string;
  createdBy: string;
}

interface SurveyQuestion {
  id: string;
  type: 'text' | 'multiple_choice' | 'rating' | 'number' | 'date';
  question: string;
  options?: string[];
  required: boolean;
}

// Demo surveys data
const demoSurveys: Survey[] = [
  {
    id: '1',
    title: 'Baseline Education Assessment',
    description: 'Initial assessment of educational needs and current literacy levels in target communities.',
    status: 'completed',
    questions: [
      { id: '1', type: 'multiple_choice', question: 'What is your highest level of education?', options: ['None', 'Primary', 'Secondary', 'Higher'], required: true },
      { id: '2', type: 'rating', question: 'Rate your reading skills (1-5)', required: true },
      { id: '3', type: 'text', question: 'What are your main educational challenges?', required: false }
    ],
    responses: 1247,
    targetResponses: 1500,
    createdDate: '2024-01-15',
    lastModified: '2024-01-20',
    createdBy: 'Sarah Johnson'
  },
  {
    id: '2',
    title: 'Mid-term Impact Survey',
    description: 'Evaluation of project progress and impact on beneficiaries halfway through implementation.',
    status: 'active',
    questions: [
      { id: '1', type: 'rating', question: 'How satisfied are you with the project services? (1-10)', required: true },
      { id: '2', type: 'multiple_choice', question: 'Which services have you used?', options: ['Education Support', 'Health Services', 'Economic Support', 'Infrastructure'], required: true },
      { id: '3', type: 'text', question: 'What improvements have you noticed in your community?', required: false }
    ],
    responses: 432,
    targetResponses: 1200,
    createdDate: '2024-02-01',
    lastModified: '2024-02-15',
    createdBy: 'Ahmed Hassan'
  },
  {
    id: '3',
    title: 'Beneficiary Feedback Form',
    description: 'Continuous feedback collection from project beneficiaries.',
    status: 'active',
    questions: [
      { id: '1', type: 'rating', question: 'Overall satisfaction with project (1-5)', required: true },
      { id: '2', type: 'text', question: 'Suggestions for improvement', required: false },
      { id: '3', type: 'multiple_choice', question: 'How did you hear about this project?', options: ['Community Leader', 'Radio', 'Social Media', 'Friend/Family'], required: false }
    ],
    responses: 89,
    targetResponses: 500,
    createdDate: '2024-02-10',
    lastModified: '2024-02-12',
    createdBy: 'Maria Rodriguez'
  }
];

export default function ProjectSurveys({ project }: ProjectSurveysProps) {
  const { language } = useLanguage();
  const [surveys, setSurveys] = useState<Survey[]>(demoSurveys);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [showBuilderDialog, setShowBuilderDialog] = useState(false);

  const filteredSurveys = surveys.filter(survey => {
    const matchesSearch = survey.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         survey.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || survey.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'draft':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    if (language === 'en') {
      return status.charAt(0).toUpperCase() + status.slice(1);
    }
    switch (status) {
      case 'active': return 'نشط';
      case 'completed': return 'مكتمل';
      case 'paused': return 'متوقف';
      case 'draft': return 'مسودة';
      default: return status;
    }
  };

  const handleAdd = () => {
    setSelectedSurvey(null);
    setIsEditing(false);
    setShowBuilderDialog(true);
  };

  const handleEdit = (survey: Survey) => {
    setSelectedSurvey(survey);
    setIsEditing(true);
    setShowBuilderDialog(true);
  };

  const handleDelete = (id: string) => {
    setSurveys(prev => prev.filter(s => s.id !== id));
  };

  const toggleSurveyStatus = (id: string) => {
    setSurveys(prev => prev.map(survey => {
      if (survey.id === id) {
        const newStatus = survey.status === 'active' ? 'paused' : 'active';
        return { ...survey, status: newStatus };
      }
      return survey;
    }));
  };

  const getProgressPercentage = (responses: number, target: number) => {
    return Math.min(100, (responses / target) * 100);
  };

  // Calculate statistics
  const totalSurveys = surveys.length;
  const activeSurveys = surveys.filter(s => s.status === 'active').length;
  const totalResponses = surveys.reduce((sum, s) => sum + s.responses, 0);
  const averageResponseRate = surveys.reduce((sum, s) => sum + getProgressPercentage(s.responses, s.targetResponses), 0) / totalSurveys;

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
              {activeSurveys} {language === 'en' ? 'active' : 'نشط'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Responses' : 'إجمالي الاستجابات'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalResponses.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Across all surveys' : 'عبر جميع الاستطلاعات'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Avg Response Rate' : 'متوسط معدل الاستجابة'}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(averageResponseRate)}%</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Response completion' : 'إكمال الاستجابة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Collection Status' : 'حالة الجمع'}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeSurveys}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Currently collecting' : 'يتم الجمع حالياً'}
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
              <SelectItem value="active">{getStatusLabel('active')}</SelectItem>
              <SelectItem value="completed">{getStatusLabel('completed')}</SelectItem>
              <SelectItem value="paused">{getStatusLabel('paused')}</SelectItem>
              <SelectItem value="draft">{getStatusLabel('draft')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAIDialog(true)}>
            <Bot className="h-4 w-4 mr-2" />
            {language === 'en' ? 'AI Generator' : 'مولد الذكاء الاصطناعي'}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Create Survey' : 'إنشاء استطلاع'}
          </Button>
        </div>
      </div>

      {/* Surveys Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Data Collection Surveys' : 'استطلاعات جمع البيانات'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Survey' : 'الاستطلاع'}</TableHead>
                  <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Progress' : 'التقدم'}</TableHead>
                  <TableHead>{language === 'en' ? 'Questions' : 'الأسئلة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Created By' : 'أنشأه'}</TableHead>
                  <TableHead>{language === 'en' ? 'Last Modified' : 'آخر تعديل'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSurveys.map((survey) => {
                  const progress = getProgressPercentage(survey.responses, survey.targetResponses);
                  return (
                    <TableRow key={survey.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{survey.title}</div>
                          <div className="text-sm text-muted-foreground max-w-xs truncate">
                            {survey.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(survey.status)}>
                          {getStatusLabel(survey.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{survey.responses.toLocaleString()}</span>
                            <span>{survey.targetResponses.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-center">{Math.round(progress)}%</div>
                        </div>
                      </TableCell>
                      <TableCell>{survey.questions.length}</TableCell>
                      <TableCell>{survey.createdBy}</TableCell>
                      <TableCell>{new Date(survey.lastModified).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleSurveyStatus(survey.id)}
                            disabled={survey.status === 'completed' || survey.status === 'draft'}
                          >
                            {survey.status === 'active' ? 
                              <Pause className="h-4 w-4" /> : 
                              <Play className="h-4 w-4" />
                            }
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(survey)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedSurvey(survey)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(survey.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* AI Survey Generator Dialog */}
      <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              {language === 'en' ? 'AI Survey Generator' : 'مولد الاستطلاع بالذكاء الاصطناعي'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Generate survey questions automatically based on your project indicators and objectives.'
                : 'توليد أسئلة الاستطلاع تلقائياً بناءً على مؤشرات مشروعك وأهدافه.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'en' ? 'Suggested Survey Templates' : 'قوالب الاستطلاع المقترحة'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 border rounded">
                  <div className="font-medium">
                    {language === 'en' ? 'Education Impact Assessment' : 'تقييم تأثير التعليم'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? '12 questions covering literacy improvement, school attendance, and educational satisfaction'
                      : '12 سؤالاً يغطي تحسين القراءة والكتابة وحضور المدرسة والرضا التعليمي'
                    }
                  </div>
                  <Button size="sm" className="mt-2">
                    {language === 'en' ? 'Use Template' : 'استخدام القالب'}
                  </Button>
                </div>
                <div className="p-3 border rounded">
                  <div className="font-medium">
                    {language === 'en' ? 'Beneficiary Satisfaction Survey' : 'استطلاع رضا المستفيدين'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? '8 questions measuring satisfaction with project services and outcomes'
                      : '8 أسئلة لقياس الرضا عن خدمات المشروع ونتائجه'
                    }
                  </div>
                  <Button size="sm" className="mt-2">
                    {language === 'en' ? 'Use Template' : 'استخدام القالب'}
                  </Button>
                </div>
                <div className="p-3 border rounded">
                  <div className="font-medium">
                    {language === 'en' ? 'Community Needs Assessment' : 'تقييم احتياجات المجتمع'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? '15 questions identifying community priorities and resource needs'
                      : '15 سؤالاً لتحديد أولويات المجتمع واحتياجات الموارد'
                    }
                  </div>
                  <Button size="sm" className="mt-2">
                    {language === 'en' ? 'Use Template' : 'استخدام القالب'}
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

      {/* Survey Builder Dialog */}
      <Dialog open={showBuilderDialog} onOpenChange={setShowBuilderDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing 
                ? (language === 'en' ? 'Edit Survey' : 'تعديل الاستطلاع')
                : (language === 'en' ? 'Create New Survey' : 'إنشاء استطلاع جديد')
              }
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Design your survey with questions that will help measure project impact.'
                : 'صمم استطلاعك بأسئلة ستساعد في قياس تأثير المشروع.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4">
              <div>
                <Label htmlFor="title">
                  {language === 'en' ? 'Survey Title' : 'عنوان الاستطلاع'}
                </Label>
                <Input
                  id="title"
                  defaultValue={selectedSurvey?.title || ''}
                  placeholder={language === 'en' ? 'Enter survey title' : 'أدخل عنوان الاستطلاع'}
                />
              </div>
              <div>
                <Label htmlFor="description">
                  {language === 'en' ? 'Description' : 'الوصف'}
                </Label>
                <Textarea
                  id="description"
                  defaultValue={selectedSurvey?.description || ''}
                  placeholder={language === 'en' ? 'Describe the purpose of this survey' : 'وصف الغرض من هذا الاستطلاع'}
                />
              </div>
              <div>
                <Label htmlFor="target">
                  {language === 'en' ? 'Target Responses' : 'الاستجابات المستهدفة'}
                </Label>
                <Input
                  id="target"
                  type="number"
                  defaultValue={selectedSurvey?.targetResponses || 100}
                  placeholder="100"
                />
              </div>
            </div>
            
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {language === 'en' ? 'Questions' : 'الأسئلة'}
                </h3>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Add Question' : 'إضافة سؤال'}
                </Button>
              </div>
              
              {/* Demo question editor */}
              <div className="space-y-3">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <Badge>Multiple Choice</Badge>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input 
                      defaultValue="What is your overall satisfaction with the project?"
                      className="mb-2"
                    />
                    <div className="space-y-1">
                      <Input defaultValue="Very Satisfied" className="h-8" />
                      <Input defaultValue="Satisfied" className="h-8" />
                      <Input defaultValue="Neutral" className="h-8" />
                      <Input defaultValue="Dissatisfied" className="h-8" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowBuilderDialog(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button onClick={() => setShowBuilderDialog(false)}>
              {language === 'en' ? 'Save Survey' : 'حفظ الاستطلاع'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}