import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemSurveyTemplates, SurveyTemplate } from '@/hooks/useSystemSurveyTemplates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Search, MoreVertical, Edit, Trash2, Copy, FileText, Clock } from 'lucide-react';

const categoryColors: Record<string, string> = {
  health: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  demographics: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  satisfaction: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  impact: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  registration: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
};

const categoryLabels: Record<string, { en: string; ar: string }> = {
  health: { en: 'Health', ar: 'الصحة' },
  demographics: { en: 'Demographics', ar: 'البيانات الديموغرافية' },
  satisfaction: { en: 'Satisfaction', ar: 'الرضا' },
  impact: { en: 'Impact', ar: 'التأثير' },
  registration: { en: 'Registration', ar: 'التسجيل' },
};

export default function SystemSurveyTemplates() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { templates, isLoading, deleteTemplate, toggleTemplateActive, createTemplate } = useSystemSurveyTemplates();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<SurveyTemplate | null>(null);

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.name_ar?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (template: SurveyTemplate) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (templateToDelete) {
      await deleteTemplate.mutateAsync(templateToDelete.id);
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    }
  };

  const handleDuplicate = async (template: SurveyTemplate) => {
    const newTemplate = {
      name: `${template.name} (Copy)`,
      name_ar: template.name_ar ? `${template.name_ar} (نسخة)` : undefined,
      description: template.description,
      description_ar: template.description_ar,
      category: template.category,
      tags: template.tags,
      source: template.source,
      estimated_time: template.estimated_time,
      icon: template.icon,
      is_system: false,
      is_active: false,
    };
    await createTemplate.mutateAsync(newTemplate);
  };

  const handleToggleActive = async (template: SurveyTemplate) => {
    await toggleTemplateActive.mutateAsync({ id: template.id, is_active: !template.is_active });
  };

  if (isLoading) {
    return (
      <div className="w-full space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'en' ? 'Survey Templates' : 'قوالب الاستطلاعات'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === 'en' 
              ? 'Manage reusable survey templates for all organizations'
              : 'إدارة قوالب الاستطلاعات القابلة لإعادة الاستخدام لجميع المؤسسات'}
          </p>
        </div>
        <Button onClick={() => navigate('/system-admin/survey-templates/new')}>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'New Template' : 'قالب جديد'}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={language === 'en' ? 'Search templates...' : 'البحث عن القوالب...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder={language === 'en' ? 'All Categories' : 'جميع الفئات'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {language === 'en' ? 'All Categories' : 'جميع الفئات'}
            </SelectItem>
            {Object.entries(categoryLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {language === 'en' ? label.en : label.ar}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {language === 'en' ? 'No templates found' : 'لم يتم العثور على قوالب'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {language === 'en' 
                ? 'Get started by creating your first survey template.'
                : 'ابدأ بإنشاء أول قالب استطلاع.'}
            </p>
            <Button onClick={() => navigate('/system-admin/survey-templates/new')}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Create Template' : 'إنشاء قالب'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <Card key={template.id} className={`relative ${!template.is_active ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{template.icon}</span>
                    <div>
                      <CardTitle className="text-lg">
                        {language === 'en' ? template.name : template.name_ar || template.name}
                      </CardTitle>
                      <Badge className={`mt-1 ${categoryColors[template.category]}`}>
                        {language === 'en' 
                          ? categoryLabels[template.category]?.en 
                          : categoryLabels[template.category]?.ar}
                      </Badge>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/system-admin/survey-templates/edit/${template.id}`)}>
                        <Edit className="h-4 w-4 mr-2" />
                        {language === 'en' ? 'Edit' : 'تعديل'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDuplicate(template)}>
                        <Copy className="h-4 w-4 mr-2" />
                        {language === 'en' ? 'Duplicate' : 'تكرار'}
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleDelete(template)}
                        className="text-destructive focus:text-destructive"
                        disabled={template.is_system}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        {language === 'en' ? 'Delete' : 'حذف'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="line-clamp-2 mb-4">
                  {language === 'en' 
                    ? template.description 
                    : template.description_ar || template.description}
                </CardDescription>
                
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{template.estimated_time} {language === 'en' ? 'min' : 'دقيقة'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs">
                      {template.is_active 
                        ? (language === 'en' ? 'Active' : 'نشط')
                        : (language === 'en' ? 'Inactive' : 'غير نشط')}
                    </span>
                    <Switch
                      checked={template.is_active}
                      onCheckedChange={() => handleToggleActive(template)}
                    />
                  </div>
                </div>

                {template.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {template.tags.slice(0, 3).map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {template.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                {template.is_system && (
                  <Badge variant="secondary" className="mt-3">
                    {language === 'en' ? 'System Template' : 'قالب النظام'}
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Delete Template' : 'حذف القالب'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en'
                ? `Are you sure you want to delete "${templateToDelete?.name}"? This action cannot be undone.`
                : `هل أنت متأكد أنك تريد حذف "${templateToDelete?.name_ar || templateToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {language === 'en' ? 'Delete' : 'حذف'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
