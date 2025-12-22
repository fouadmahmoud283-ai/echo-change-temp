import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemQuestionLibrary, LibraryQuestion, LibraryQuestionInput } from '@/hooks/useSystemQuestionLibrary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { Plus, Search, Edit, Trash2, BookOpen } from 'lucide-react';
import { getQuestionTypeLabel } from '@/types/survey';

const categories = [
  { value: 'general', label: { en: 'General', ar: 'عام' } },
  { value: 'health', label: { en: 'Health', ar: 'الصحة' } },
  { value: 'demographics', label: { en: 'Demographics', ar: 'البيانات الديموغرافية' } },
  { value: 'satisfaction', label: { en: 'Satisfaction', ar: 'الرضا' } },
  { value: 'impact', label: { en: 'Impact', ar: 'التأثير' } },
  { value: 'education', label: { en: 'Education', ar: 'التعليم' } },
  { value: 'economic', label: { en: 'Economic', ar: 'الاقتصاد' } },
];

const questionTypes = [
  'text', 'textarea', 'number', 'integer', 'decimal', 'date', 'time', 'datetime',
  'select', 'radio', 'checkbox', 'rating', 'nps', 'ranking', 'matrix',
  'file', 'image', 'signature', 'gps', 'calculated'
];

const emptyQuestion: Omit<LibraryQuestionInput, 'created_by'> = {
  title: '',
  title_ar: '',
  question_text: '',
  question_text_ar: '',
  question_type: 'text',
  options: [],
  options_ar: [],
  category: 'general',
  tags: [],
  is_active: true,
};

export default function SystemQuestionLibrary() {
  const { language } = useLanguage();
  const { questions, isLoading, createQuestion, updateQuestion, deleteQuestion, toggleQuestionActive } = useSystemQuestionLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<LibraryQuestion | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<LibraryQuestion | null>(null);
  const [formData, setFormData] = useState<Omit<LibraryQuestionInput, 'created_by'>>(emptyQuestion);
  const [tagInput, setTagInput] = useState('');
  const [activeTab, setActiveTab] = useState('english');

  const filteredQuestions = questions.filter(q => {
    const matchesSearch =
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.question_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.title_ar?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || q.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const openNewDialog = () => {
    setEditingQuestion(null);
    setFormData(emptyQuestion);
    setDialogOpen(true);
  };

  const openEditDialog = (question: LibraryQuestion) => {
    setEditingQuestion(question);
    setFormData({
      title: question.title,
      title_ar: question.title_ar || '',
      question_text: question.question_text,
      question_text_ar: question.question_text_ar || '',
      question_type: question.question_type,
      options: question.options || [],
      options_ar: question.options_ar || [],
      category: question.category,
      tags: question.tags || [],
      is_active: question.is_active,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingQuestion) {
      await updateQuestion.mutateAsync({ id: editingQuestion.id, ...formData });
    } else {
      await createQuestion.mutateAsync(formData);
    }
    setDialogOpen(false);
    setFormData(emptyQuestion);
    setEditingQuestion(null);
  };

  const handleDelete = (question: LibraryQuestion) => {
    setQuestionToDelete(question);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (questionToDelete) {
      await deleteQuestion.mutateAsync(questionToDelete.id);
      setDeleteDialogOpen(false);
      setQuestionToDelete(null);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  const needsOptions = (type: string) => {
    return ['select', 'radio', 'checkbox', 'ranking', 'matrix'].includes(type);
  };

  if (isLoading) {
    return (
      <div className="w-full space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'en' ? 'Question Library' : 'مكتبة الأسئلة'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === 'en'
              ? 'Manage reusable questions for survey templates'
              : 'إدارة الأسئلة القابلة لإعادة الاستخدام لقوالب الاستطلاعات'}
          </p>
        </div>
        <Button onClick={openNewDialog}>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Question' : 'إضافة سؤال'}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={language === 'en' ? 'Search questions...' : 'البحث عن الأسئلة...'}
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
            {categories.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>
                {language === 'en' ? cat.label.en : cat.label.ar}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Questions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {language === 'en' ? 'Questions' : 'الأسئلة'} ({filteredQuestions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {language === 'en' ? 'No questions found' : 'لم يتم العثور على أسئلة'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {language === 'en'
                  ? 'Get started by adding your first question to the library.'
                  : 'ابدأ بإضافة أول سؤال إلى المكتبة.'}
              </p>
              <Button onClick={openNewDialog}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Add Question' : 'إضافة سؤال'}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'en' ? 'Title' : 'العنوان'}</TableHead>
                    <TableHead>{language === 'en' ? 'Type' : 'النوع'}</TableHead>
                    <TableHead>{language === 'en' ? 'Category' : 'الفئة'}</TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                    <TableHead className="text-right">{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQuestions.map(question => (
                    <TableRow key={question.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {language === 'en' ? question.title : question.title_ar || question.title}
                          </p>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {language === 'en' ? question.question_text : question.question_text_ar || question.question_text}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getQuestionTypeLabel(question.question_type as any, language)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {categories.find(c => c.value === question.category)?.label[language === 'en' ? 'en' : 'ar'] || question.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={question.is_active}
                          onCheckedChange={() => toggleQuestionActive.mutateAsync({ id: question.id, is_active: !question.is_active })}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(question)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(question)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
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

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingQuestion
                ? (language === 'en' ? 'Edit Question' : 'تعديل السؤال')
                : (language === 'en' ? 'Add Question' : 'إضافة سؤال')}
            </DialogTitle>
            <DialogDescription>
              {language === 'en'
                ? 'Fill in the question details below.'
                : 'أدخل تفاصيل السؤال أدناه.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="arabic">العربية</TabsTrigger>
              </TabsList>

              <TabsContent value="english" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="question_text">Question Text *</Label>
                  <Textarea
                    id="question_text"
                    value={formData.question_text}
                    onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                    required
                    rows={3}
                  />
                </div>
              </TabsContent>

              <TabsContent value="arabic" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title_ar">العنوان</Label>
                  <Input
                    id="title_ar"
                    value={formData.title_ar}
                    onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                    dir="rtl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="question_text_ar">نص السؤال</Label>
                  <Textarea
                    id="question_text_ar"
                    value={formData.question_text_ar}
                    onChange={(e) => setFormData({ ...formData, question_text_ar: e.target.value })}
                    rows={3}
                    dir="rtl"
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="question_type">Question Type *</Label>
                <Select
                  value={formData.question_type}
                  onValueChange={(value) => setFormData({ ...formData, question_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {questionTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {getQuestionTypeLabel(type as any, language)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {language === 'en' ? cat.label.en : cat.label.ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {needsOptions(formData.question_type) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Options (EN) - one per line</Label>
                  <Textarea
                    value={formData.options.join('\n')}
                    onChange={(e) => setFormData({ ...formData, options: e.target.value.split('\n').filter(o => o.trim()) })}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Options (AR) - one per line</Label>
                  <Textarea
                    value={formData.options_ar.join('\n')}
                    onChange={(e) => setFormData({ ...formData, options_ar: e.target.value.split('\n').filter(o => o.trim()) })}
                    rows={4}
                    dir="rtl"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Add a tag..."
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">
                {language === 'en' ? 'Active' : 'نشط'}
              </Label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                {language === 'en' ? 'Cancel' : 'إلغاء'}
              </Button>
              <Button type="submit" disabled={createQuestion.isPending || updateQuestion.isPending}>
                {language === 'en' ? 'Save' : 'حفظ'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Delete Question' : 'حذف السؤال'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en'
                ? `Are you sure you want to delete "${questionToDelete?.title}"? This action cannot be undone.`
                : `هل أنت متأكد أنك تريد حذف "${questionToDelete?.title_ar || questionToDelete?.title}"؟ لا يمكن التراجع عن هذا الإجراء.`}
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
