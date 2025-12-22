import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemSurveyTemplates, SurveyTemplateInput } from '@/hooks/useSystemSurveyTemplates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Plus, Trash2, GripVertical, Save } from 'lucide-react';
import { getQuestionTypeLabel } from '@/types/survey';

const categories = [
  { value: 'health', label: { en: 'Health', ar: 'الصحة' } },
  { value: 'demographics', label: { en: 'Demographics', ar: 'البيانات الديموغرافية' } },
  { value: 'satisfaction', label: { en: 'Satisfaction', ar: 'الرضا' } },
  { value: 'impact', label: { en: 'Impact', ar: 'التأثير' } },
  { value: 'registration', label: { en: 'Registration', ar: 'التسجيل' } },
];

const questionTypes = [
  'text', 'textarea', 'number', 'integer', 'decimal', 'date', 'time', 'datetime',
  'select', 'radio', 'checkbox', 'rating', 'nps', 'ranking', 'matrix',
  'file', 'image', 'signature', 'gps', 'calculated'
];

const icons = ['📋', '📊', '🏥', '👥', '📝', '✅', '📈', '🎯', '💡', '🔍'];

interface QuestionFormData {
  id: string;
  question_text: string;
  question_text_ar: string;
  question_type: string;
  options: string[];
  options_ar: string[];
  is_required: boolean;
  hint: string;
  hint_ar: string;
}

export default function SystemSurveyTemplateForm() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const { fetchTemplateWithQuestions, createTemplate, updateTemplate, isLoading } = useSystemSurveyTemplates();

  const [loading, setLoading] = useState(isEditing);
  const [activeTab, setActiveTab] = useState('english');
  const [formData, setFormData] = useState<{
    name: string;
    name_ar: string;
    description: string;
    description_ar: string;
    category: 'health' | 'demographics' | 'satisfaction' | 'impact' | 'registration';
    tags: string[];
    source: string;
    estimated_time: number;
    icon: string;
    is_system: boolean;
    is_active: boolean;
  }>({
    name: '',
    name_ar: '',
    description: '',
    description_ar: '',
    category: 'health',
    tags: [],
    source: '',
    estimated_time: 10,
    icon: '📋',
    is_system: false,
    is_active: true,
  });
  const [tagInput, setTagInput] = useState('');
  const [questions, setQuestions] = useState<QuestionFormData[]>([]);

  useEffect(() => {
    if (isEditing && id) {
      loadTemplate(id);
    }
  }, [id, isEditing]);

  const loadTemplate = async (templateId: string) => {
    try {
      const template = await fetchTemplateWithQuestions(templateId);
      if (template) {
        setFormData({
          name: template.name,
          name_ar: template.name_ar || '',
          description: template.description || '',
          description_ar: template.description_ar || '',
          category: template.category,
          tags: template.tags || [],
          source: template.source || '',
          estimated_time: template.estimated_time,
          icon: template.icon,
          is_system: template.is_system,
          is_active: template.is_active,
        });
        setQuestions(
          (template.questions || []).map(q => ({
            id: q.id,
            question_text: q.question_text,
            question_text_ar: q.question_text_ar || '',
            question_type: q.question_type,
            options: q.options || [],
            options_ar: q.options_ar || [],
            is_required: q.is_required,
            hint: q.hint || '',
            hint_ar: q.hint_ar || '',
          }))
        );
      }
    } catch (error) {
      console.error('Error loading template:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const templateData: SurveyTemplateInput = {
      ...formData,
      questions: questions.map(q => ({
        question_text: q.question_text,
        question_text_ar: q.question_text_ar || undefined,
        question_type: q.question_type,
        options: q.options,
        options_ar: q.options_ar,
        is_required: q.is_required,
        hint: q.hint || undefined,
        hint_ar: q.hint_ar || undefined,
        validation_rules: {},
        metadata: {},
        order_index: 0,
      })),
    };

    if (isEditing && id) {
      await updateTemplate.mutateAsync({ id, ...templateData });
    } else {
      await createTemplate.mutateAsync(templateData);
    }
    navigate('/system-admin/survey-templates');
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

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: crypto.randomUUID(),
        question_text: '',
        question_text_ar: '',
        question_type: 'text',
        options: [],
        options_ar: [],
        is_required: false,
        hint: '',
        hint_ar: '',
      },
    ]);
  };

  const updateQuestion = (index: number, field: keyof QuestionFormData, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const needsOptions = (type: string) => {
    return ['select', 'radio', 'checkbox', 'ranking', 'matrix'].includes(type);
  };

  if (loading) {
    return (
      <div className="w-full space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/system-admin/survey-templates')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {isEditing
              ? (language === 'en' ? 'Edit Template' : 'تعديل القالب')
              : (language === 'en' ? 'Create Template' : 'إنشاء قالب')}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en'
              ? 'Configure your survey template details and questions'
              : 'قم بتكوين تفاصيل قالب الاستطلاع والأسئلة'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Template Details */}
        <Card>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Template Details' : 'تفاصيل القالب'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="arabic">العربية</TabsTrigger>
              </TabsList>

              <TabsContent value="english" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Template Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="source">Source</Label>
                    <Input
                      id="source"
                      value={formData.source}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      placeholder="e.g., WHO, UNICEF"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>
              </TabsContent>

              <TabsContent value="arabic" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name_ar">اسم القالب</Label>
                  <Input
                    id="name_ar"
                    value={formData.name_ar}
                    onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                    dir="rtl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description_ar">الوصف</Label>
                  <Textarea
                    id="description_ar"
                    value={formData.description_ar}
                    onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                    rows={3}
                    dir="rtl"
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: any) => setFormData({ ...formData, category: value })}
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
              <div className="space-y-2">
                <Label htmlFor="estimated_time">Estimated Time (min)</Label>
                <Input
                  id="estimated_time"
                  type="number"
                  min={1}
                  value={formData.estimated_time}
                  onChange={(e) => setFormData({ ...formData, estimated_time: parseInt(e.target.value) || 10 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="icon">Icon</Label>
                <Select
                  value={formData.icon}
                  onValueChange={(value) => setFormData({ ...formData, icon: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {icons.map(icon => (
                      <SelectItem key={icon} value={icon}>
                        <span className="text-xl">{icon}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 space-y-2">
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

            <div className="flex items-center gap-6 mt-6">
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
              <div className="flex items-center gap-2">
                <Switch
                  id="is_system"
                  checked={formData.is_system}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_system: checked })}
                />
                <Label htmlFor="is_system">
                  {language === 'en' ? 'System Template' : 'قالب النظام'}
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {language === 'en' ? 'Questions' : 'الأسئلة'}
            </CardTitle>
            <Button type="button" onClick={addQuestion}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Add Question' : 'إضافة سؤال'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                {language === 'en'
                  ? 'No questions added yet. Click "Add Question" to get started.'
                  : 'لم تتم إضافة أسئلة بعد. انقر على "إضافة سؤال" للبدء.'}
              </p>
            ) : (
              questions.map((question, index) => (
                <Card key={question.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="cursor-move text-muted-foreground mt-2">
                      <GripVertical className="h-5 w-5" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Question Text (EN) *</Label>
                          <Input
                            value={question.question_text}
                            onChange={(e) => updateQuestion(index, 'question_text', e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Question Text (AR)</Label>
                          <Input
                            value={question.question_text_ar}
                            onChange={(e) => updateQuestion(index, 'question_text_ar', e.target.value)}
                            dir="rtl"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Question Type *</Label>
                          <Select
                            value={question.question_type}
                            onValueChange={(value) => updateQuestion(index, 'question_type', value)}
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
                          <Label>Hint (EN)</Label>
                          <Input
                            value={question.hint}
                            onChange={(e) => updateQuestion(index, 'hint', e.target.value)}
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-8">
                          <Switch
                            checked={question.is_required}
                            onCheckedChange={(checked) => updateQuestion(index, 'is_required', checked)}
                          />
                          <Label>{language === 'en' ? 'Required' : 'مطلوب'}</Label>
                        </div>
                      </div>
                      {needsOptions(question.question_type) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Options (EN) - one per line</Label>
                            <Textarea
                              value={question.options.join('\n')}
                              onChange={(e) => updateQuestion(index, 'options', e.target.value.split('\n').filter(o => o.trim()))}
                              rows={4}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Options (AR) - one per line</Label>
                            <Textarea
                              value={question.options_ar.join('\n')}
                              onChange={(e) => updateQuestion(index, 'options_ar', e.target.value.split('\n').filter(o => o.trim()))}
                              rows={4}
                              dir="rtl"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeQuestion(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/system-admin/survey-templates')}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button type="submit" disabled={createTemplate.isPending || updateTemplate.isPending}>
            <Save className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Save Template' : 'حفظ القالب'}
          </Button>
        </div>
      </form>
    </div>
  );
}
