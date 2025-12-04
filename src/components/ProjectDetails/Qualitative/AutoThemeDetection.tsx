import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Sparkles, Loader2, Tag, Plus, Quote } from 'lucide-react';
import { useQualitativeInsights } from '@/hooks/useQualitativeInsights';
import { useSurveyThemes } from '@/hooks/useSurveyThemes';
import type { ThemeDetectionResult } from '@/types/qualitative';

interface AutoThemeDetectionProps {
  surveyId: string;
  textResponses: string[];
  questionId?: string;
}

export default function AutoThemeDetection({ surveyId, textResponses, questionId }: AutoThemeDetectionProps) {
  const { language } = useLanguage();
  const { analyzeWithAI, isAnalyzing, getInsightsByType } = useQualitativeInsights(surveyId);
  const { createTheme } = useSurveyThemes(surveyId);
  const [selectedThemes, setSelectedThemes] = useState<Set<number>>(new Set());

  const themeInsights = getInsightsByType('themes');
  const detectedThemes: ThemeDetectionResult[] = themeInsights[0]?.content || [];

  const handleAnalyze = () => {
    analyzeWithAI.mutate({
      analysisType: 'themes',
      textResponses,
      questionId,
    });
  };

  const toggleThemeSelection = (index: number) => {
    setSelectedThemes(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const createSelectedThemes = async () => {
    const themesToCreate = detectedThemes.filter((_, i) => selectedThemes.has(i));
    
    for (const theme of themesToCreate) {
      await createTheme.mutateAsync({
        name: theme.name,
        name_ar: theme.name_ar,
        description: theme.description,
        description_ar: theme.description_ar,
      });
    }
    
    setSelectedThemes(new Set());
  };

  const THEME_COLORS = [
    '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6',
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          {language === 'en' ? 'AI Theme Detection' : 'اكتشاف المواضيع بالذكاء الاصطناعي'}
        </CardTitle>
        <div className="flex gap-2">
          {selectedThemes.size > 0 && (
            <Button 
              onClick={createSelectedThemes}
              size="sm"
              variant="outline"
            >
              <Plus className="h-4 w-4 me-2" />
              {language === 'en' 
                ? `Add ${selectedThemes.size} Theme${selectedThemes.size > 1 ? 's' : ''}`
                : `إضافة ${selectedThemes.size} موضوع`
              }
            </Button>
          )}
          <Button 
            onClick={handleAnalyze} 
            disabled={isAnalyzing || textResponses.length === 0}
            size="sm"
          >
            {isAnalyzing ? (
              <Loader2 className="h-4 w-4 me-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 me-2" />
            )}
            {language === 'en' ? 'Detect Themes' : 'اكتشاف المواضيع'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {detectedThemes.length === 0 ? (
          <div className="text-center py-12">
            <Tag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {language === 'en' ? 'No themes detected yet' : 'لم يتم اكتشاف مواضيع بعد'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {language === 'en' 
                ? 'Click "Detect Themes" to automatically identify themes in your responses.'
                : 'انقر على "اكتشاف المواضيع" لتحديد المواضيع تلقائيًا في استجاباتك.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {language === 'en' 
                ? 'Select themes to add them to your theme library:'
                : 'حدد المواضيع لإضافتها إلى مكتبة المواضيع الخاصة بك:'
              }
            </p>

            <div className="grid grid-cols-1 gap-4">
              {detectedThemes.map((theme, index) => (
                <div
                  key={index}
                  className={`p-4 border rounded-lg transition-colors cursor-pointer ${
                    selectedThemes.has(index) ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => toggleThemeSelection(index)}
                >
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={selectedThemes.has(index)}
                      onCheckedChange={() => toggleThemeSelection(index)}
                    />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: THEME_COLORS[index % THEME_COLORS.length] }}
                        />
                        <span className="font-medium">
                          {language === 'en' ? theme.name : (theme.name_ar || theme.name)}
                        </span>
                        <Badge variant="secondary">
                          {theme.frequency} {language === 'en' ? 'mentions' : 'إشارات'}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">
                        {language === 'en' ? theme.description : (theme.description_ar || theme.description)}
                      </p>

                      {theme.examples && theme.examples.length > 0 && (
                        <div className="space-y-1 mt-2">
                          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                            <Quote className="h-3 w-3" />
                            {language === 'en' ? 'Example quotes:' : 'اقتباسات نموذجية:'}
                          </p>
                          {theme.examples.slice(0, 2).map((example, i) => (
                            <p key={i} className="text-sm italic text-muted-foreground ps-4 border-s-2 border-muted">
                              "{example}"
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
