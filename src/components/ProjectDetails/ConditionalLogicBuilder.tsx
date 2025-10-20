import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { X, Plus } from "lucide-react";
import type { ConditionalLogic, SurveyQuestion } from "@/types/survey";

interface ConditionalLogicBuilderProps {
  logic: ConditionalLogic;
  onChange: (logic: ConditionalLogic) => void;
  availableQuestions: SurveyQuestion[];
  currentQuestionId?: string;
  language?: string;
}

export function ConditionalLogicBuilder({ 
  logic, 
  onChange, 
  availableQuestions,
  currentQuestionId,
  language = 'en'
}: ConditionalLogicBuilderProps) {
  const conditions = logic.showIf || [];
  
  const addCondition = () => {
    onChange({
      ...logic,
      showIf: [
        ...conditions,
        { questionId: '', operator: 'equals', value: '' }
      ]
    });
  };

  const updateCondition = (index: number, field: string, value: any) => {
    const newConditions = [...conditions];
    newConditions[index] = { ...newConditions[index], [field]: value };
    onChange({ ...logic, showIf: newConditions });
  };

  const removeCondition = (index: number) => {
    const newConditions = conditions.filter((_, i) => i !== index);
    onChange({ ...logic, showIf: newConditions.length > 0 ? newConditions : undefined });
  };

  // Filter questions based on whether we're editing an existing question or adding a new one
  const currentQuestionOrderIndex = currentQuestionId 
    ? availableQuestions.find(aq => aq.id === currentQuestionId)?.order_index 
    : undefined;
  
  // For conditional logic: show only preceding questions
  // When adding new question (no currentQuestionId), all existing questions are "preceding"
  // When editing existing question, only show questions with lower order_index
  const precedingQuestions = availableQuestions.filter(q => {
    if (q.id === currentQuestionId) return false; // Never show current question
    if (currentQuestionOrderIndex === undefined) return true; // New question: show all
    return q.order_index < currentQuestionOrderIndex; // Existing: only preceding
  });
  
  // For skip logic: show only following questions
  // When adding new question, show all existing questions (they'll all be before the new one)
  // When editing existing question, only show questions with higher order_index
  const followingQuestions = availableQuestions.filter(q => {
    if (q.id === currentQuestionId) return false; // Never show current question
    if (currentQuestionOrderIndex === undefined) return true; // New question: show all existing
    return q.order_index > currentQuestionOrderIndex; // Existing: only following
  });

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Conditional Logic</h4>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addCondition}
          disabled={precedingQuestions.length === 0}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Condition
        </Button>
      </div>

      {precedingQuestions.length === 0 && (
        <div className="p-4 border rounded-lg bg-muted/50">
          <p className="text-sm text-muted-foreground">
            💡 {language === 'en' 
              ? 'Conditional logic requires at least one previous question. Add more questions to the survey first.'
              : 'يتطلب المنطق الشرطي وجود سؤال واحد سابق على الأقل. أضف المزيد من الأسئلة إلى الاستطلاع أولاً.'
            }
          </p>
        </div>
      )}

      {conditions.map((condition, index) => (
        <div key={index} className="space-y-3 p-3 border rounded-lg bg-background">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">
              {index === 0 ? 'Show this question if:' : 'AND:'}
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeCondition(index)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Question</Label>
              <Select
                value={condition.questionId}
                onValueChange={(value) => updateCondition(index, 'questionId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select question" />
                </SelectTrigger>
                <SelectContent>
                  {precedingQuestions.map((q) => (
                    <SelectItem key={q.id} value={q.id}>
                      {q.question_text.substring(0, 30)}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Operator</Label>
              <Select
                value={condition.operator}
                onValueChange={(value) => updateCondition(index, 'operator', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="equals">Equals</SelectItem>
                  <SelectItem value="contains">Contains</SelectItem>
                  <SelectItem value="greater_than">Greater than</SelectItem>
                  <SelectItem value="less_than">Less than</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Value</Label>
              <Input
                value={condition.value}
                onChange={(e) => updateCondition(index, 'value', e.target.value)}
                placeholder="Enter value"
              />
            </div>
          </div>
        </div>
      ))}

      <div className="space-y-2 pt-2 border-t">
        <Label htmlFor="skipTo" className="text-sm">
          {language === 'en' ? 'Skip to question (optional)' : 'انتقل إلى السؤال (اختياري)'}
        </Label>
        <Select
          value={logic.skipTo || ''}
          onValueChange={(value) => onChange({ ...logic, skipTo: value || undefined })}
        >
          <SelectTrigger id="skipTo">
            <SelectValue placeholder={language === 'en' ? 'Continue to next question' : 'تابع إلى السؤال التالي'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">
              {language === 'en' ? 'Continue to next question' : 'تابع إلى السؤال التالي'}
            </SelectItem>
            {followingQuestions.length > 0 ? (
              followingQuestions.map((q) => (
                <SelectItem key={q.id} value={q.id}>
                  {language === 'en' ? 'Skip to' : 'انتقل إلى'}: {q.question_text.substring(0, 40)}...
                </SelectItem>
              ))
            ) : (
              <SelectItem value="" disabled>
                {language === 'en' 
                  ? 'No following questions available' 
                  : 'لا توجد أسئلة تالية متاحة'
                }
              </SelectItem>
            )}
          </SelectContent>
        </Select>
        {followingQuestions.length === 0 && (
          <p className="text-xs text-muted-foreground">
            {language === 'en' 
              ? 'Skip logic only works with questions that come after this one.'
              : 'منطق التخطي يعمل فقط مع الأسئلة التي تأتي بعد هذا السؤال.'
            }
          </p>
        )}
      </div>
    </div>
  );
}
