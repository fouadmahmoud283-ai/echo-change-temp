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
}

export function ConditionalLogicBuilder({ 
  logic, 
  onChange, 
  availableQuestions,
  currentQuestionId 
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

  // Filter out current question and questions that come after it
  const precedingQuestions = availableQuestions.filter(q => 
    q.id !== currentQuestionId && 
    (currentQuestionId ? q.order_index < (availableQuestions.find(aq => aq.id === currentQuestionId)?.order_index || 999) : true)
  );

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
        <p className="text-sm text-muted-foreground">
          No previous questions available for conditional logic
        </p>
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
        <Label htmlFor="skipTo" className="text-sm">Skip to question (optional)</Label>
        <Select
          value={logic.skipTo || ''}
          onValueChange={(value) => onChange({ ...logic, skipTo: value || undefined })}
        >
          <SelectTrigger id="skipTo">
            <SelectValue placeholder="Continue to next question" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Continue to next question</SelectItem>
            {availableQuestions
              .filter(q => q.id !== currentQuestionId)
              .map((q) => (
                <SelectItem key={q.id} value={q.id}>
                  Skip to: {q.question_text.substring(0, 40)}...
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
