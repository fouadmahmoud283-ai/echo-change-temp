import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSurvey, useSurveyResponses } from '@/hooks/useSurveys';
import type { SurveyQuestion } from '@/types/survey';

interface SurveyResponseFormProps {
  surveyId: string;
  onComplete?: () => void;
}

export default function SurveyResponseForm({ surveyId, onComplete }: SurveyResponseFormProps) {
  const { language } = useLanguage();
  const { survey, isLoading } = useSurvey(surveyId);
  const { submitResponse } = useSurveyResponses(surveyId);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!survey || !survey.questions || survey.questions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">
            {language === 'en' ? 'No questions available in this survey.' : 'لا توجد أسئلة في هذا الاستطلاع.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = survey.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / survey.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === survey.questions.length - 1;

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentQuestion.is_required && !answers[currentQuestion.id]) {
      return;
    }
    
    if (isLastQuestion) {
      handleSubmit();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await submitResponse.mutateAsync(answers);
      setIsComplete(true);
      setTimeout(() => {
        onComplete?.();
      }, 2000);
    } catch (error) {
      console.error('Error submitting survey:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isComplete) {
    return (
      <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20">
        <CardContent className="py-12 text-center">
          <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">
            {language === 'en' ? 'Thank You!' : 'شكراً لك!'}
          </h3>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'Your response has been submitted successfully.' 
              : 'تم إرسال إجابتك بنجاح.'
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{survey.title}</CardTitle>
          {survey.description && (
            <CardDescription className="text-base">{survey.description}</CardDescription>
          )}
          <div className="flex items-center gap-4 pt-4">
            <Progress value={progress} className="flex-1" />
            <Badge variant="secondary">
              {currentQuestionIndex + 1} / {survey.questions.length}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Question Card */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-start gap-2">
            <Badge variant="outline" className="mt-1">
              {language === 'en' ? 'Q' : 'س'}{currentQuestionIndex + 1}
            </Badge>
            <div className="flex-1">
              <CardTitle className="text-xl leading-relaxed">
                {currentQuestion.question_text}
                {currentQuestion.is_required && (
                  <span className="text-destructive ml-1">*</span>
                )}
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {renderQuestionInput(
            currentQuestion,
            answers[currentQuestion.id],
            (value) => handleAnswerChange(currentQuestion.id, value),
            language
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between gap-4">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          size="lg"
          className="w-32"
        >
          <ChevronLeft className="h-5 w-5 mr-1" />
          {language === 'en' ? 'Previous' : 'السابق'}
        </Button>
        
        <Button
          onClick={handleNext}
          disabled={(currentQuestion.is_required && !answers[currentQuestion.id]) || isSubmitting}
          size="lg"
          className="w-32"
        >
          {isSubmitting ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
          ) : (
            <>
              {isLastQuestion 
                ? (language === 'en' ? 'Submit' : 'إرسال')
                : (language === 'en' ? 'Next' : 'التالي')
              }
              {!isLastQuestion && <ChevronRight className="h-5 w-5 ml-1" />}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function renderQuestionInput(
  question: SurveyQuestion,
  value: any,
  onChange: (value: any) => void,
  language: string
) {
  switch (question.question_type) {
    case 'text':
      return (
        <Textarea
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={language === 'en' ? 'Enter your answer...' : 'أدخل إجابتك...'}
          className="min-h-[120px] text-lg"
          required={question.is_required}
        />
      );

    case 'numeric':
      return (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={language === 'en' ? 'Enter a number...' : 'أدخل رقماً...'}
          className="text-lg"
          required={question.is_required}
          min={question.validation_rules?.min}
          max={question.validation_rules?.max}
        />
      );

    case 'decimal':
      return (
        <Input
          type="number"
          step="0.01"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={language === 'en' ? 'Enter a decimal number...' : 'أدخل رقماً عشرياً...'}
          className="text-lg"
          required={question.is_required}
          min={question.validation_rules?.min}
          max={question.validation_rules?.max}
        />
      );

    case 'percentage':
      return (
        <div className="space-y-2">
          <Input
            type="number"
            min="0"
            max="100"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="0-100"
            className="text-lg"
            required={question.is_required}
          />
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? 'Enter a percentage (0-100)' : 'أدخل نسبة مئوية (0-100)'}
          </p>
        </div>
      );

    case 'date':
      return (
        <Input
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="text-lg"
          required={question.is_required}
          min={question.validation_rules?.minDate}
          max={question.validation_rules?.maxDate}
        />
      );

    case 'time':
      return (
        <Input
          type="time"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="text-lg"
          required={question.is_required}
        />
      );

    case 'datetime':
      return (
        <Input
          type="datetime-local"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="text-lg"
          required={question.is_required}
        />
      );

    case 'range':
      const rangeMin = question.metadata?.rangeMin || 0;
      const rangeMax = question.metadata?.rangeMax || 100;
      const rangeStep = question.metadata?.rangeStep || 1;
      return (
        <div className="space-y-4">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{rangeMin}</span>
            <span className="font-medium text-lg text-foreground">{value || rangeMin}</span>
            <span>{rangeMax}</span>
          </div>
          <input
            type="range"
            min={rangeMin}
            max={rangeMax}
            step={rangeStep}
            value={value || rangeMin}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
          />
        </div>
      );

    case 'yes_no':
      return (
        <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
          <div className="flex items-center space-x-3 space-x-reverse border rounded-lg p-4 hover:bg-accent cursor-pointer">
            <RadioGroupItem value="yes" id={`${question.id}-yes`} className="h-5 w-5" />
            <Label htmlFor={`${question.id}-yes`} className="text-lg cursor-pointer flex-1">
              {language === 'en' ? 'Yes' : 'نعم'}
            </Label>
          </div>
          <div className="flex items-center space-x-3 space-x-reverse border rounded-lg p-4 hover:bg-accent cursor-pointer">
            <RadioGroupItem value="no" id={`${question.id}-no`} className="h-5 w-5" />
            <Label htmlFor={`${question.id}-no`} className="text-lg cursor-pointer flex-1">
              {language === 'en' ? 'No' : 'لا'}
            </Label>
          </div>
        </RadioGroup>
      );

    case 'multiple_choice':
      return (
        <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
          {question.options && question.options.map((option: string, index: number) => (
            <div key={index} className="flex items-center space-x-3 space-x-reverse border rounded-lg p-4 hover:bg-accent cursor-pointer">
              <RadioGroupItem value={option} id={`${question.id}-${index}`} className="h-5 w-5" />
              <Label htmlFor={`${question.id}-${index}`} className="text-lg cursor-pointer flex-1">
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      );

    case 'checkbox':
      const selectedValues = value || [];
      return (
        <div className="space-y-3">
          {question.options && question.options.map((option: string, index: number) => (
            <div key={index} className="flex items-center space-x-3 space-x-reverse border rounded-lg p-4 hover:bg-accent cursor-pointer">
              <Checkbox
                id={`${question.id}-${index}`}
                checked={selectedValues.includes(option)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    onChange([...selectedValues, option]);
                  } else {
                    onChange(selectedValues.filter((v: string) => v !== option));
                  }
                }}
                className="h-5 w-5"
              />
              <Label htmlFor={`${question.id}-${index}`} className="text-lg cursor-pointer flex-1">
                {option}
              </Label>
            </div>
          ))}
        </div>
      );

    case 'rating':
      const maxRating = question.metadata?.ratingMax || 5;
      return (
        <div className="flex gap-2 text-4xl">
          {Array.from({ length: maxRating }, (_, i) => i + 1).map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange(rating)}
              className={`transition-colors ${
                value && rating <= value ? 'text-yellow-500' : 'text-muted hover:text-yellow-300'
              }`}
            >
              ★
            </button>
          ))}
        </div>
      );

    case 'ranking':
      return (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? 'Drag to reorder by preference (1 = most preferred)' : 'اسحب لإعادة الترتيب حسب التفضيل (1 = الأكثر تفضيلاً)'}
          </p>
          <div className="space-y-2">
            {question.options?.map((option: string, index: number) => (
              <div key={index} className="flex items-center gap-3 border rounded-lg p-3 bg-background">
                <Badge variant="outline">{index + 1}</Badge>
                <span>{option}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'acknowledge':
      return (
        <div className="flex items-center space-x-3 space-x-reverse border rounded-lg p-4">
          <Checkbox
            id={question.id}
            checked={value === true}
            onCheckedChange={(checked) => onChange(checked)}
            className="h-5 w-5"
          />
          <Label htmlFor={question.id} className="text-lg cursor-pointer flex-1">
            {language === 'en' ? 'I acknowledge' : 'أقر بذلك'}
          </Label>
        </div>
      );

    case 'likert_scale':
      const scaleOptions = question.options || [
        language === 'en' ? 'Strongly Disagree' : 'لا أوافق بشدة',
        language === 'en' ? 'Disagree' : 'لا أوافق',
        language === 'en' ? 'Neutral' : 'محايد',
        language === 'en' ? 'Agree' : 'أوافق',
        language === 'en' ? 'Strongly Agree' : 'أوافق بشدة'
      ];
      
      return (
        <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
          {scaleOptions.map((option: string, index: number) => (
            <div key={index} className="flex items-center space-x-3 space-x-reverse border rounded-lg p-4 hover:bg-accent cursor-pointer">
              <RadioGroupItem value={option} id={`${question.id}-${index}`} className="h-5 w-5" />
              <Label htmlFor={`${question.id}-${index}`} className="text-lg cursor-pointer flex-1">
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      );

    case 'photo':
    case 'audio':
    case 'video':
    case 'file':
      const fileType = question.question_type === 'photo' ? 'image/*' : 
                      question.question_type === 'audio' ? 'audio/*' :
                      question.question_type === 'video' ? 'video/*' : '*/*';
      return (
        <div className="space-y-2">
          <Input
            type="file"
            accept={fileType}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onChange(file.name);
            }}
            className="text-lg"
            required={question.is_required}
          />
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? `Upload ${question.question_type}` : `تحميل ${question.question_type}`}
          </p>
        </div>
      );

    case 'signature':
      return (
        <div className="border-2 border-dashed rounded-lg p-8 text-center">
          <p className="text-muted-foreground">
            {language === 'en' ? 'Signature pad (coming soon)' : 'لوحة التوقيع (قريباً)'}
          </p>
        </div>
      );

    case 'geolocation':
      return (
        <div className="space-y-2">
          <Button type="button" variant="outline" className="w-full">
            {language === 'en' ? 'Capture Location' : 'التقاط الموقع'}
          </Button>
          {value && (
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Location captured' : 'تم التقاط الموقع'}
            </p>
          )}
        </div>
      );

    case 'matrix':
      const matrixRows = question.metadata?.matrixRows || [];
      const matrixColumns = question.metadata?.matrixColumns || [];
      const matrixType = question.metadata?.matrixType || 'select_one';
      const matrixValue = value || {};

      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="border p-3 bg-muted text-start"></th>
                {matrixColumns.map((col: string, idx: number) => (
                  <th key={idx} className="border p-3 bg-muted text-center font-medium">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrixRows.map((row: string, rowIdx: number) => (
                <tr key={rowIdx}>
                  <td className="border p-3 font-medium bg-muted/50">{row}</td>
                  {matrixColumns.map((col: string, colIdx: number) => (
                    <td key={colIdx} className="border p-3 text-center">
                      {matrixType === 'select_one' ? (
                        <input
                          type="radio"
                          name={`matrix-${question.id}-${rowIdx}`}
                          checked={matrixValue[row] === col}
                          onChange={() => onChange({ ...matrixValue, [row]: col })}
                          className="h-5 w-5 cursor-pointer accent-primary"
                        />
                      ) : matrixType === 'select_multiple' ? (
                        <input
                          type="checkbox"
                          checked={matrixValue[row]?.includes(col) || false}
                          onChange={(e) => {
                            const rowValues = matrixValue[row] || [];
                            const newRowValues = e.target.checked
                              ? [...rowValues, col]
                              : rowValues.filter((v: string) => v !== col);
                            onChange({ ...matrixValue, [row]: newRowValues });
                          }}
                          className="h-5 w-5 cursor-pointer accent-primary"
                        />
                      ) : (
                        <Input
                          type="text"
                          value={matrixValue[row]?.[col] || ''}
                          onChange={(e) => {
                            const rowValues = matrixValue[row] || {};
                            onChange({ ...matrixValue, [row]: { ...rowValues, [col]: e.target.value } });
                          }}
                          className="text-center"
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'calculate':
      const formula = question.metadata?.formula || '';
      const calculatedValue = value || '';
      
      useEffect(() => {
        // Simple formula evaluation (can be enhanced)
        try {
          // This is a placeholder - in production, use a safe formula parser
          const result = eval(formula);
          if (!isNaN(result)) {
            onChange(result);
          }
        } catch (error) {
          console.error('Formula calculation error:', error);
        }
      }, [formula]);

      return (
        <div className="space-y-2">
          <div className="bg-muted/50 p-4 rounded-lg border">
            <div className="text-sm text-muted-foreground mb-2">
              {language === 'en' ? 'Calculated Value:' : 'القيمة المحسوبة:'}
            </div>
            <div className="text-2xl font-bold">{calculatedValue || '—'}</div>
          </div>
          {formula && (
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Formula: ' : 'الصيغة: '}{formula}
            </p>
          )}
        </div>
      );

    case 'note':
      return (
        <div className="bg-muted/50 p-4 rounded-lg border-l-4 border-primary">
          <p className="text-muted-foreground italic">
            {language === 'en' ? 'This is informational only - no response needed.' : 'هذا للمعلومات فقط - لا حاجة للرد.'}
          </p>
        </div>
      );

    case 'calculate':
      return (
        <div className="bg-muted/50 p-4 rounded-lg">
          <p className="text-lg font-medium">
            {language === 'en' ? 'Calculated value: ' : 'القيمة المحسوبة: '}
            <span className="text-primary">{value || '0'}</span>
          </p>
        </div>
      );

    case 'hidden':
      return null;

    default:
      return (
        <Input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="text-lg"
          required={question.is_required}
        />
      );
  }
}
