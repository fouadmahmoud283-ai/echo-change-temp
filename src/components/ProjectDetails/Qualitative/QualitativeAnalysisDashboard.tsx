import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Tag, Cloud, List, SmilePlus, Sparkles, Highlighter, Search, 
  FileText, Download, BarChart3 
} from 'lucide-react';
import ThemeManager from './ThemeManager';
import WordCloudVisualization from './WordCloudVisualization';
import WordFrequencyAnalysis from './WordFrequencyAnalysis';
import SentimentAnalysis from './SentimentAnalysis';
import AutoThemeDetection from './AutoThemeDetection';
import TextCodingInterface from './TextCodingInterface';
import QualitativeSearchQuery from './QualitativeSearchQuery';
import { useSurveyThemes } from '@/hooks/useSurveyThemes';
import { useCodedSegments } from '@/hooks/useCodedSegments';
import type { Survey, SurveyResponse, SurveyQuestion } from '@/types/survey';

interface QualitativeAnalysisDashboardProps {
  survey: Survey;
  responses: SurveyResponse[];
  questions: SurveyQuestion[];
}

export default function QualitativeAnalysisDashboard({ 
  survey, 
  responses, 
  questions 
}: QualitativeAnalysisDashboardProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('all');
  
  const { themes } = useSurveyThemes(survey.id);
  const { segments } = useCodedSegments(survey.id);

  // Filter to only text-based questions
  const textQuestions = useMemo(() => 
    questions.filter(q => ['text', 'note'].includes(q.question_type)),
    [questions]
  );

  // Extract text responses
  const textResponses = useMemo(() => {
    const result: string[] = [];
    
    responses.forEach(response => {
      const answers = response.survey_answers || [];
      answers.forEach(answer => {
        const question = questions.find(q => q.id === answer.question_id);
        if (question && ['text', 'note'].includes(question.question_type)) {
          if (selectedQuestionId === 'all' || answer.question_id === selectedQuestionId) {
            const value = typeof answer.answer_value === 'object' 
              ? JSON.stringify(answer.answer_value)
              : String(answer.answer_value || '');
            if (value.trim()) {
              result.push(value);
            }
          }
        }
      });
    });

    return result;
  }, [responses, questions, selectedQuestionId]);

  // Prepare data for coding interface
  const codingResponses = useMemo(() => {
    const result: Array<{
      id: string;
      questionId: string;
      questionText: string;
      text: string;
    }> = [];

    responses.forEach(response => {
      const answers = response.survey_answers || [];
      answers.forEach(answer => {
        const question = questions.find(q => q.id === answer.question_id);
        if (question && ['text', 'note'].includes(question.question_type)) {
          if (selectedQuestionId === 'all' || answer.question_id === selectedQuestionId) {
            const value = typeof answer.answer_value === 'object' 
              ? JSON.stringify(answer.answer_value)
              : String(answer.answer_value || '');
            if (value.trim()) {
              result.push({
                id: response.id,
                questionId: question.id,
                questionText: question.question_text,
                text: value,
              });
            }
          }
        }
      });
    });

    return result;
  }, [responses, questions, selectedQuestionId]);

  // Prepare data for search
  const searchableResponses = useMemo(() => {
    return codingResponses.map(r => ({
      ...r,
      submittedAt: responses.find(res => res.id === r.id)?.submitted_at || new Date().toISOString(),
    }));
  }, [codingResponses, responses]);

  // Stats
  const stats = {
    totalTextResponses: textResponses.length,
    totalThemes: themes.length,
    totalCodedSegments: segments.length,
    codingProgress: textResponses.length > 0 
      ? Math.round((segments.length / textResponses.length) * 100)
      : 0,
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{stats.totalTextResponses}</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Text Responses' : 'استجابات نصية'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Tag className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{stats.totalThemes}</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Themes' : 'المواضيع'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Highlighter className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{stats.totalCodedSegments}</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Coded Segments' : 'مقاطع مرمزة'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{stats.codingProgress}%</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Coding Progress' : 'تقدم الترميز'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Question Filter */}
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">
          {language === 'en' ? 'Filter by Question:' : 'تصفية حسب السؤال:'}
        </label>
        <Select value={selectedQuestionId} onValueChange={setSelectedQuestionId}>
          <SelectTrigger className="w-[300px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {language === 'en' ? 'All Text Questions' : 'جميع الأسئلة النصية'}
            </SelectItem>
            {textQuestions.map(q => (
              <SelectItem key={q.id} value={q.id}>
                {q.question_text.length > 50 
                  ? `${q.question_text.slice(0, 50)}...` 
                  : q.question_text
                }
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-3xl grid-cols-6">
          <TabsTrigger value="overview" className="flex items-center gap-1">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Overview' : 'نظرة عامة'}
            </span>
          </TabsTrigger>
          <TabsTrigger value="themes" className="flex items-center gap-1">
            <Tag className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Themes' : 'المواضيع'}
            </span>
          </TabsTrigger>
          <TabsTrigger value="wordcloud" className="flex items-center gap-1">
            <Cloud className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Words' : 'الكلمات'}
            </span>
          </TabsTrigger>
          <TabsTrigger value="sentiment" className="flex items-center gap-1">
            <SmilePlus className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Sentiment' : 'المشاعر'}
            </span>
          </TabsTrigger>
          <TabsTrigger value="coding" className="flex items-center gap-1">
            <Highlighter className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Coding' : 'الترميز'}
            </span>
          </TabsTrigger>
          <TabsTrigger value="search" className="flex items-center gap-1">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Search' : 'البحث'}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AutoThemeDetection 
              surveyId={survey.id} 
              textResponses={textResponses}
              questionId={selectedQuestionId !== 'all' ? selectedQuestionId : undefined}
            />
            <WordCloudVisualization textResponses={textResponses} />
          </div>
        </TabsContent>

        <TabsContent value="themes" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ThemeManager surveyId={survey.id} />
            <AutoThemeDetection 
              surveyId={survey.id} 
              textResponses={textResponses}
              questionId={selectedQuestionId !== 'all' ? selectedQuestionId : undefined}
            />
          </div>
        </TabsContent>

        <TabsContent value="wordcloud" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WordCloudVisualization textResponses={textResponses} />
            <WordFrequencyAnalysis textResponses={textResponses} />
          </div>
        </TabsContent>

        <TabsContent value="sentiment" className="space-y-6">
          <SentimentAnalysis 
            surveyId={survey.id}
            textResponses={textResponses}
            questionId={selectedQuestionId !== 'all' ? selectedQuestionId : undefined}
          />
        </TabsContent>

        <TabsContent value="coding" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <TextCodingInterface 
                surveyId={survey.id}
                responses={codingResponses}
              />
            </div>
            <div>
              <ThemeManager surveyId={survey.id} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="search" className="space-y-6">
          <QualitativeSearchQuery 
            surveyId={survey.id}
            responses={searchableResponses}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
