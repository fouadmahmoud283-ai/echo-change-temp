import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, GripVertical, Eye, Save, Sparkles, ChevronDown, ChevronUp, Settings, BookOpen, Layers, FileText } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSurvey } from '@/hooks/useSurveys';
import { SurveyQuestion, CreateQuestionData, questionTypeNeedsOptions, QuestionType, getQuestionTypeLabel as getTypeLabel, ValidationRules, ConditionalLogic, getQuestionTypeCategory, SurveySettings as SurveySettingsType, SurveySection } from '@/types/survey';
import { ValidationRulesBuilder } from './ValidationRulesBuilder';
import { ConditionalLogicBuilder } from './ConditionalLogicBuilder';
import QuestionLibrary from './QuestionLibrary';
import { SurveyLibrary } from './SurveyLibrary';
import SurveySettings from './SurveySettings';
import { SurveyTemplate } from '@/types/surveyTemplate';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SurveyBuilderProps {
  surveyId: string;
}

export default function SurveyBuilder({ surveyId }: SurveyBuilderProps) {
  const { language } = useLanguage();
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<SurveyQuestion | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showQuestionLibrary, setShowQuestionLibrary] = useState(false);
  const [showSurveyLibrary, setShowSurveyLibrary] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sections, setSections] = useState<SurveySection[]>([]);

  const {
    survey,
    isLoading,
    addQuestion,
    updateQuestion,
    deleteQuestion
  } = useSurvey(surveyId);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id && survey?.questions) {
      const oldIndex = survey.questions.findIndex(q => q.id === active.id);
      const newIndex = survey.questions.findIndex(q => q.id === over.id);
      
      const reorderedQuestions = arrayMove(survey.questions, oldIndex, newIndex);
      
      // Update order_index for all affected questions
      reorderedQuestions.forEach((question, index) => {
        if (question.order_index !== index) {
          updateQuestion.mutate({ 
            questionId: question.id, 
            updates: { order_index: index } 
          });
        }
      });
    }
  };

  const handleSaveSettings = (settings: SurveySettingsType) => {
    // Save settings to survey
    console.log('Saving settings:', settings);
    // TODO: Add mutation to update survey settings
  };

  const handleImportSurveyTemplate = (template: SurveyTemplate) => {
    template.questions.forEach((q, index) => {
      const newQuestion: CreateQuestionData = {
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.options,
        is_required: q.is_required,
        hint: q.hint,
        validation_rules: q.validation_rules,
        metadata: q.metadata,
        order_index: (survey?.questions?.length || 0) + index
      };
      addQuestion.mutate(newQuestion);
    });
    setShowSurveyLibrary(false);
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-24 bg-muted rounded-lg"></div>
      ))}
    </div>;
  }

  if (!survey) {
    return <div className="text-center py-8">
      <p className="text-muted-foreground">
        {language === 'en' ? 'Survey not found' : 'لم يتم العثور على الاستطلاع'}
      </p>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Survey Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{survey.title}</h2>
          <p className="text-muted-foreground">{survey.description}</p>
          <Badge variant={survey.status === 'published' ? 'default' : 'secondary'} className="mt-2">
            {survey.status === 'draft' ? (language === 'en' ? 'Draft' : 'مسودة') :
             survey.status === 'published' ? (language === 'en' ? 'Published' : 'منشور') :
             (language === 'en' ? 'Closed' : 'مغلق')}
          </Badge>
        </div>
        <div className="flex gap-2">
          <TooltipProvider>
            <Button variant="outline" onClick={() => setShowSurveyLibrary(true)}>
              <FileText className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Survey Library' : 'مكتبة الاستطلاعات'}
            </Button>
            <Button variant="outline" onClick={() => setShowQuestionLibrary(true)}>
              <BookOpen className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Question Library' : 'مكتبة الأسئلة'}
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => setShowSettings(true)}>
                  <Settings className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{language === 'en' ? 'Settings' : 'الإعدادات'}</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => setShowPreview(true)}>
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{language === 'en' ? 'Preview' : 'معاينة'}</p>
              </TooltipContent>
            </Tooltip>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Save & Publish' : 'حفظ ونشر'}
            </Button>
          </TooltipProvider>
        </div>
      </div>

      {/* AI Assistant */}
      <Card className="border-dashed border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {language === 'en' ? 'AI Survey Assistant' : 'مساعد الاستطلاع الذكي'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            {language === 'en' 
              ? 'Let AI help you create survey questions based on your project indicators and logframe.'
              : 'دع الذكاء الاصطناعي يساعدك في إنشاء أسئلة الاستطلاع بناءً على مؤشرات المشروع والإطار المنطقي.'
            }
          </p>
          <Button variant="outline" size="sm">
            <Sparkles className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Generate Questions' : 'توليد الأسئلة'}
          </Button>
        </CardContent>
      </Card>

      {/* Questions List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {language === 'en' ? 'Survey Questions' : 'أسئلة الاستطلاع'}
          </h3>
          <Button onClick={() => setIsAddingQuestion(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Add Question' : 'إضافة سؤال'}
          </Button>
        </div>

        {survey.questions?.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">
                {language === 'en' 
                  ? 'No questions added yet. Start building your survey!'
                  : 'لم تتم إضافة أسئلة بعد. ابدأ في بناء استطلاعك!'
                }
              </p>
              <div className="flex gap-2">
                <Button onClick={() => setIsAddingQuestion(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Add Question' : 'إضافة سؤال'}
                </Button>
                <Button variant="outline" onClick={() => setShowQuestionLibrary(true)}>
                  <BookOpen className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Browse Templates' : 'تصفح القوالب'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={survey.questions?.map(q => q.id) || []}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {survey.questions?.map((question, index) => (
                  <SortableQuestionCard
                    key={question.id}
                    question={question}
                    index={index}
                    onEdit={setEditingQuestion}
                    onDelete={(id) => deleteQuestion.mutate(id)}
                    language={language}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add/Edit Question Dialog */}
      <QuestionDialog
        isOpen={isAddingQuestion || !!editingQuestion}
        onClose={() => {
          setIsAddingQuestion(false);
          setEditingQuestion(null);
        }}
        onSubmit={(data) => {
          if (editingQuestion) {
            updateQuestion.mutate({ questionId: editingQuestion.id, updates: data });
        } else {
          const newQuestion: CreateQuestionData = {
            question_text: data.question_text || '',
            question_type: data.question_type || 'text',
            is_required: data.is_required || false,
            options: data.options,
            order_index: survey.questions?.length || 0
          };
          addQuestion.mutate(newQuestion);
        }
        }}
        question={editingQuestion}
        isLoading={addQuestion.isPending || updateQuestion.isPending}
        language={language}
        surveyId={surveyId}
      />

      {/* Survey Library Dialog */}
      <SurveyLibrary
        open={showSurveyLibrary}
        onOpenChange={setShowSurveyLibrary}
        onImport={handleImportSurveyTemplate}
      />

      {/* Question Library Dialog */}
      <QuestionLibrary
        isOpen={showQuestionLibrary}
        onClose={() => setShowQuestionLibrary(false)}
        onSelectTemplate={(template) => {
          const newQuestion: CreateQuestionData = {
            question_text: template.question_text,
            question_type: template.question_type,
            options: template.options,
            is_required: false,
            order_index: survey.questions?.length || 0
          };
          addQuestion.mutate(newQuestion);
        }}
        language={language}
      />

      {/* Survey Settings Dialog */}
      <SurveySettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={handleSaveSettings}
        currentSettings={survey.settings}
        language={language}
      />

      {/* Survey Preview Dialog */}
      <SurveyPreview
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        survey={survey}
        language={language}
      />
    </div>
  );
}

// Sortable Question Card Component
interface SortableQuestionCardProps {
  question: SurveyQuestion;
  index: number;
  onEdit: (question: SurveyQuestion) => void;
  onDelete: (id: string) => void;
  language: string;
}

function SortableQuestionCard({ question, index, onEdit, onDelete, language }: SortableQuestionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <QuestionCard
        question={question}
        index={index}
        onEdit={onEdit}
        onDelete={onDelete}
        language={language}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

interface QuestionCardProps {
  question: SurveyQuestion;
  index: number;
  onEdit: (question: SurveyQuestion) => void;
  onDelete: (id: string) => void;
  language: string;
  dragHandleProps?: any;
}

function QuestionCard({ question, index, onEdit, onDelete, language, dragHandleProps }: QuestionCardProps) {
  const [showAllOptions, setShowAllOptions] = useState(false);
  const MAX_VISIBLE_OPTIONS = 5;
  
  const hasOptions = question.options && question.options.length > 0;
  const displayedOptions = showAllOptions 
    ? question.options 
    : question.options?.slice(0, MAX_VISIBLE_OPTIONS);
  const hasMoreOptions = question.options && question.options.length > MAX_VISIBLE_OPTIONS;

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div 
            {...dragHandleProps}
            className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="outline" className="text-xs">
                {index + 1}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {getTypeLabel(question.question_type, language)}
              </Badge>
              {question.is_required && (
                <Badge variant="destructive" className="text-xs">
                  {language === 'en' ? 'Required' : 'مطلوب'}
                </Badge>
              )}
            </div>
            
            <h4 className="font-medium mb-2 break-words">{question.question_text}</h4>
            
            {question.hint && (
              <p className="text-sm text-muted-foreground mb-2 italic">
                💡 {question.hint}
              </p>
            )}
            
            {hasOptions && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {displayedOptions?.map((option: string, i: number) => (
                    <Badge key={i} variant="outline" className="text-xs px-2 py-1">
                      {option}
                    </Badge>
                  ))}
                </div>
                {hasMoreOptions && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllOptions(!showAllOptions)}
                    className="h-7 text-xs"
                  >
                    {showAllOptions ? (
                      <>
                        <ChevronUp className="h-3 w-3 mr-1" />
                        {language === 'en' ? 'Show less' : 'عرض أقل'}
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3 w-3 mr-1" />
                        {language === 'en' 
                          ? `Show ${question.options!.length - MAX_VISIBLE_OPTIONS} more` 
                          : `عرض ${question.options!.length - MAX_VISIBLE_OPTIONS} أكثر`
                        }
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="sm" onClick={() => onEdit(question)}>
              <Edit className="h-4 w-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {language === 'en' ? 'Delete Question' : 'حذف السؤال'}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {language === 'en'
                      ? 'Are you sure you want to delete this question? This action cannot be undone.'
                      : 'هل أنت متأكد من حذف هذا السؤال؟ لا يمكن التراجع عن هذا الإجراء.'
                    }
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>
                    {language === 'en' ? 'Cancel' : 'إلغاء'}
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(question.id)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {language === 'en' ? 'Delete' : 'حذف'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface QuestionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<CreateQuestionData>) => void;
  question?: SurveyQuestion | null;
  isLoading?: boolean;
  language: string;
  surveyId: string;
}

function QuestionDialog({ isOpen, onClose, onSubmit, question, isLoading, language, surveyId }: QuestionDialogProps) {
  const { survey } = useSurvey(surveyId);
  const [questionText, setQuestionText] = useState(question?.question_text || '');
  const [questionType, setQuestionType] = useState<QuestionType>(question?.question_type || 'text');
  const [isRequired, setIsRequired] = useState(question?.is_required || false);
  const [options, setOptions] = useState<string[]>(question?.options || []);
  const [newOption, setNewOption] = useState('');
  const [hint, setHint] = useState(question?.hint || '');
  const [validationRules, setValidationRules] = useState<ValidationRules>(question?.validation_rules || {});
  const [conditionalLogic, setConditionalLogic] = useState<ConditionalLogic>(question?.conditional_logic || {});
  const [metadata, setMetadata] = useState<Record<string, any>>(question?.metadata || {});

  // Update form when question changes
  useEffect(() => {
    if (question) {
      setQuestionText(question.question_text);
      setQuestionType(question.question_type);
      setIsRequired(question.is_required);
      setOptions(Array.isArray(question.options) ? question.options : []);
      setHint(question.hint || '');
      setValidationRules(question.validation_rules || {});
      setConditionalLogic(question.conditional_logic || {});
      setMetadata(question.metadata || {});
    } else {
      setQuestionText('');
      setQuestionType('text');
      setIsRequired(false);
      setOptions([]);
      setHint('');
      setValidationRules({});
      setConditionalLogic({});
      setMetadata({});
    }
    setNewOption('');
  }, [question, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate options for question types that need them
    if (questionTypeNeedsOptions(questionType) && options.length < 2) {
      return; // Don't submit if not enough options
    }
    
    // Validate conditional logic references
    const allQuestionIds = survey?.questions?.map(q => q.id) || [];
    if (conditionalLogic.showIf) {
      const invalidConditions = conditionalLogic.showIf.some(
        cond => cond.questionId && !allQuestionIds.includes(cond.questionId)
      );
      if (invalidConditions) {
        console.error('Invalid question reference in conditional logic');
        return;
      }
    }
    
    // Validate skip logic reference
    if (conditionalLogic.skipTo && !allQuestionIds.includes(conditionalLogic.skipTo)) {
      console.error('Invalid question reference in skip logic');
      return;
    }
    
    const data: Partial<CreateQuestionData> = {
      question_text: questionText,
      question_type: questionType,
      is_required: isRequired,
      options: questionTypeNeedsOptions(questionType) ? options : undefined,
      hint: hint || undefined,
      validation_rules: Object.keys(validationRules).length > 0 ? validationRules : undefined,
      conditional_logic: (conditionalLogic.showIf && conditionalLogic.showIf.length > 0) || conditionalLogic.skipTo 
        ? conditionalLogic 
        : undefined,
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined
    };

    onSubmit(data);
    
    if (!question) {
      setQuestionText('');
      setQuestionType('text');
      setIsRequired(false);
      setOptions([]);
      setHint('');
      setValidationRules({});
      setConditionalLogic({});
      setMetadata({});
    }
    onClose();
  };

  const addOption = () => {
    if (newOption.trim()) {
      setOptions([...options, newOption.trim()]);
      setNewOption('');
    }
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {question 
              ? (language === 'en' ? 'Edit Question' : 'تعديل السؤال')
              : (language === 'en' ? 'Add Question' : 'إضافة سؤال')
            }
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Create or edit a survey question with different response types, validation, and logic.'
              : 'إنشاء أو تعديل سؤال الاستطلاع مع أنواع استجابة مختلفة والتحقق والمنطق.'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">
                {language === 'en' ? 'Basic' : 'أساسي'}
              </TabsTrigger>
              <TabsTrigger value="validation">
                <Settings className="h-4 w-4 mr-1" />
                {language === 'en' ? 'Validation' : 'التحقق'}
              </TabsTrigger>
              <TabsTrigger value="logic">
                {language === 'en' ? 'Logic' : 'المنطق'}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="questionText">
              {language === 'en' ? 'Question Text' : 'نص السؤال'}
            </Label>
            <Textarea
              id="questionText"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder={language === 'en' ? 'Enter your question...' : 'أدخل سؤالك...'}
              required
            />
          </div>

              <div className="space-y-2">
                <Label htmlFor="questionType">
                  {language === 'en' ? 'Question Type' : 'نوع السؤال'}
                </Label>
                <Select value={questionType} onValueChange={(value) => setQuestionType(value as QuestionType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      {language === 'en' ? 'Basic Types' : 'الأنواع الأساسية'}
                    </div>
                    <SelectItem value="text">{getTypeLabel('text', language)}</SelectItem>
                    <SelectItem value="numeric">{getTypeLabel('numeric', language)}</SelectItem>
                    <SelectItem value="decimal">{getTypeLabel('decimal', language)}</SelectItem>
                    <SelectItem value="percentage">{getTypeLabel('percentage', language)}</SelectItem>
                    <SelectItem value="date">{getTypeLabel('date', language)}</SelectItem>
                    <SelectItem value="time">{getTypeLabel('time', language)}</SelectItem>
                    <SelectItem value="datetime">{getTypeLabel('datetime', language)}</SelectItem>
                    
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-2">
                      {language === 'en' ? 'Selection Types' : 'أنواع الاختيار'}
                    </div>
                    <SelectItem value="yes_no">{getTypeLabel('yes_no', language)}</SelectItem>
                    <SelectItem value="multiple_choice">{getTypeLabel('multiple_choice', language)}</SelectItem>
                    <SelectItem value="checkbox">{getTypeLabel('checkbox', language)}</SelectItem>
                    <SelectItem value="rating">{getTypeLabel('rating', language)}</SelectItem>
                    <SelectItem value="ranking">{getTypeLabel('ranking', language)}</SelectItem>
                    <SelectItem value="likert_scale">{getTypeLabel('likert_scale', language)}</SelectItem>
                    <SelectItem value="acknowledge">{getTypeLabel('acknowledge', language)}</SelectItem>
                    
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-2">
                      {language === 'en' ? 'Media Types' : 'أنواع الوسائط'}
                    </div>
                    <SelectItem value="photo">{getTypeLabel('photo', language)}</SelectItem>
                    <SelectItem value="audio">{getTypeLabel('audio', language)}</SelectItem>
                    <SelectItem value="video">{getTypeLabel('video', language)}</SelectItem>
                    <SelectItem value="file">{getTypeLabel('file', language)}</SelectItem>
                    <SelectItem value="signature">{getTypeLabel('signature', language)}</SelectItem>
                    <SelectItem value="geolocation">{getTypeLabel('geolocation', language)}</SelectItem>
                    
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-2">
                      {language === 'en' ? 'Advanced Types' : 'الأنواع المتقدمة'}
                    </div>
                    <SelectItem value="range">{getTypeLabel('range', language)}</SelectItem>
                    <SelectItem value="calculate">{getTypeLabel('calculate', language)}</SelectItem>
                    <SelectItem value="matrix">{getTypeLabel('matrix', language)}</SelectItem>
                    <SelectItem value="note">{getTypeLabel('note', language)}</SelectItem>
                    <SelectItem value="hidden">{getTypeLabel('hidden', language)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

          <div className="space-y-2">
            <Label htmlFor="hint">
              {language === 'en' ? 'Hint (Optional)' : 'تلميح (اختياري)'}
            </Label>
            <Input
              id="hint"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder={language === 'en' ? 'Helper text to guide respondents...' : 'نص مساعد لتوجيه المستجيبين...'}
            />
          </div>

          {questionTypeNeedsOptions(questionType) && (
            <div className="space-y-2">
              <Label>
                {language === 'en' ? 'Options' : 'الخيارات'}
                <span className="text-muted-foreground text-xs ml-2">
                  ({language === 'en' ? 'Minimum 2 options required' : 'الحد الأدنى خياران مطلوبان'})
                </span>
              </Label>
              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input value={option} readOnly className="text-base" />
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeOption(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    value={newOption}
                    onChange={(e) => setNewOption(e.target.value)}
                    placeholder={language === 'en' ? 'Add option...' : 'إضافة خيار...'}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addOption())}
                  />
                  <Button type="button" onClick={addOption} variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {options.length < 2 && (
                  <p className="text-sm text-destructive">
                    {language === 'en' 
                      ? 'Please add at least 2 options' 
                      : 'يرجى إضافة خيارين على الأقل'
                    }
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Matrix Question Configuration */}
          {questionType === 'matrix' && (
            <div className="space-y-4 border rounded-lg p-4 bg-muted/30">
              <h4 className="font-medium text-sm">
                {language === 'en' ? 'Matrix Configuration' : 'تكوين المصفوفة'}
              </h4>
              
              <div className="space-y-2">
                <Label>
                  {language === 'en' ? 'Matrix Type' : 'نوع المصفوفة'}
                </Label>
                <Select 
                  value={metadata.matrixType || 'select_one'} 
                  onValueChange={(value) => setMetadata({...metadata, matrixType: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="select_one">
                      {language === 'en' ? 'Select One (Radio)' : 'اختر واحد (راديو)'}
                    </SelectItem>
                    <SelectItem value="select_multiple">
                      {language === 'en' ? 'Select Multiple (Checkbox)' : 'اختر متعدد (مربع اختيار)'}
                    </SelectItem>
                    <SelectItem value="text">
                      {language === 'en' ? 'Text Input' : 'إدخال نصي'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>
                  {language === 'en' ? 'Rows' : 'الصفوف'}
                </Label>
                <Textarea
                  value={metadata.matrixRows?.join('\n') || ''}
                  onChange={(e) => setMetadata({
                    ...metadata, 
                    matrixRows: e.target.value.split('\n').filter(r => r.trim())
                  })}
                  placeholder={language === 'en' ? 'Enter each row on a new line...' : 'أدخل كل صف في سطر جديد...'}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label>
                  {language === 'en' ? 'Columns' : 'الأعمدة'}
                </Label>
                <Textarea
                  value={metadata.matrixColumns?.join('\n') || ''}
                  onChange={(e) => setMetadata({
                    ...metadata, 
                    matrixColumns: e.target.value.split('\n').filter(c => c.trim())
                  })}
                  placeholder={language === 'en' ? 'Enter each column on a new line...' : 'أدخل كل عمود في سطر جديد...'}
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Calculated Field Configuration */}
          {questionType === 'calculate' && (
            <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
              <h4 className="font-medium text-sm">
                {language === 'en' ? 'Calculation Formula' : 'صيغة الحساب'}
              </h4>
              <Textarea
                value={metadata.formula || ''}
                onChange={(e) => setMetadata({...metadata, formula: e.target.value})}
                placeholder={language === 'en' ? 'e.g., ${question1} + ${question2}' : 'مثال: ${question1} + ${question2}'}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                {language === 'en' 
                  ? 'Use ${questionId} to reference other question values'
                  : 'استخدم ${questionId} للإشارة إلى قيم الأسئلة الأخرى'
                }
              </p>
            </div>
          )}

          {/* Rating Configuration */}
          {questionType === 'rating' && (
            <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
              <Label>
                {language === 'en' ? 'Maximum Rating' : 'أقصى تقييم'}
              </Label>
              <Input
                type="number"
                min="3"
                max="10"
                value={metadata.ratingMax || 5}
                onChange={(e) => setMetadata({...metadata, ratingMax: parseInt(e.target.value)})}
              />
            </div>
          )}

          {/* Range Configuration */}
          {questionType === 'range' && (
            <div className="space-y-4 border rounded-lg p-4 bg-muted/30">
              <h4 className="font-medium text-sm">
                {language === 'en' ? 'Range Configuration' : 'تكوين النطاق'}
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Min' : 'الحد الأدنى'}</Label>
                  <Input
                    type="number"
                    value={metadata.rangeMin || 0}
                    onChange={(e) => setMetadata({...metadata, rangeMin: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Max' : 'الحد الأقصى'}</Label>
                  <Input
                    type="number"
                    value={metadata.rangeMax || 100}
                    onChange={(e) => setMetadata({...metadata, rangeMax: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Step' : 'الخطوة'}</Label>
                  <Input
                    type="number"
                    value={metadata.rangeStep || 1}
                    onChange={(e) => setMetadata({...metadata, rangeStep: parseInt(e.target.value)})}
                  />
                </div>
              </div>
            </div>
          )}

              <div className="flex items-center space-x-2">
                <Switch
                  id="required"
                  checked={isRequired}
                  onCheckedChange={setIsRequired}
                />
                <Label htmlFor="required">
                  {language === 'en' ? 'Required question' : 'سؤال مطلوب'}
                </Label>
              </div>
            </TabsContent>

            <TabsContent value="validation" className="space-y-4 mt-4">
              <ValidationRulesBuilder
                questionType={questionType}
                rules={validationRules}
                onChange={setValidationRules}
              />
            </TabsContent>

            <TabsContent value="logic" className="space-y-4 mt-4">
              <ConditionalLogicBuilder
                logic={conditionalLogic}
                onChange={setConditionalLogic}
                availableQuestions={survey?.questions || []}
                currentQuestionId={question?.id}
                language={language}
              />
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || (questionTypeNeedsOptions(questionType) && options.length < 2)}
            >
              {isLoading 
                ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...')
                : question
                  ? (language === 'en' ? 'Update' : 'تحديث')
                  : (language === 'en' ? 'Add Question' : 'إضافة سؤال')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface SurveyPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  survey: any;
  language: string;
}

function SurveyPreview({ isOpen, onClose, survey, language }: SurveyPreviewProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Survey Preview' : 'معاينة الاستطلاع'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'This is how your survey will appear to respondents.'
              : 'هذه هي الطريقة التي سيظهر بها الاستطلاع للمستجيبين.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold mb-2">{survey.title}</h2>
            {survey.description && (
              <p className="text-muted-foreground">{survey.description}</p>
            )}
          </div>

          <div className="space-y-4">
            {survey.questions?.map((question: SurveyQuestion, index: number) => (
              <Card key={question.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-2 mb-3">
                    <span className="text-sm font-medium">{index + 1}.</span>
                    <div className="flex-1">
                      <p className="font-medium">{question.question_text}</p>
                      {question.is_required && (
                        <span className="text-red-500 text-sm">*</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-6">
                    {renderPreviewInput(question, language)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-end">
            <Button onClick={onClose}>
              {language === 'en' ? 'Close Preview' : 'إغلاق المعاينة'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function renderPreviewInput(question: SurveyQuestion, language: string) {
  switch (question.question_type) {
    case 'text':
      return <Input placeholder={language === 'en' ? 'Type your answer...' : 'اكتب إجابتك...'} disabled />;
    case 'numeric':
    case 'percentage':
      return <Input type="number" placeholder="0" disabled />;
    case 'date':
      return <Input type="date" disabled />;
    case 'yes_no':
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input type="radio" name={question.id} disabled />
            {language === 'en' ? 'Yes' : 'نعم'}
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name={question.id} disabled />
            {language === 'en' ? 'No' : 'لا'}
          </label>
        </div>
      );
    case 'multiple_choice':
      return (
        <div className="space-y-2">
          {question.options?.map((option: string, i: number) => (
            <label key={i} className="flex items-center gap-2">
              <input type="radio" name={question.id} disabled />
              {option}
            </label>
          ))}
        </div>
      );
    case 'checkbox':
      return (
        <div className="space-y-2">
          {question.options?.map((option: string, i: number) => (
            <label key={i} className="flex items-center gap-2">
              <input type="checkbox" disabled />
              {option}
            </label>
          ))}
        </div>
      );
    case 'likert_scale':
      return (
        <div className="flex justify-between items-center">
          {['1', '2', '3', '4', '5'].map(value => (
            <label key={value} className="flex flex-col items-center gap-1">
              <input type="radio" name={question.id} disabled />
              <span className="text-sm">{value}</span>
            </label>
          ))}
        </div>
      );
    default:
      return <Input placeholder={language === 'en' ? 'Type your answer...' : 'اكتب إجابتك...'} disabled />;
  }
}