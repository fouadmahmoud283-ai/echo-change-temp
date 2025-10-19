import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import type { ValidationRules, QuestionType } from "@/types/survey";

interface ValidationRulesBuilderProps {
  questionType: QuestionType;
  rules: ValidationRules;
  onChange: (rules: ValidationRules) => void;
}

export function ValidationRulesBuilder({ questionType, rules, onChange }: ValidationRulesBuilderProps) {
  const updateRule = (key: keyof ValidationRules, value: any) => {
    onChange({ ...rules, [key]: value });
  };

  const showNumericRules = ['numeric', 'decimal', 'percentage', 'range'].includes(questionType);
  const showTextRules = ['text'].includes(questionType);
  const showDateRules = ['date', 'datetime'].includes(questionType);
  const showFileRules = ['photo', 'audio', 'video', 'file'].includes(questionType);

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
      <h4 className="font-medium text-sm">Validation Rules</h4>
      
      <div className="flex items-center space-x-2">
        <Checkbox
          id="required"
          checked={rules.required || false}
          onCheckedChange={(checked) => updateRule('required', checked)}
        />
        <Label htmlFor="required" className="text-sm cursor-pointer">
          Required field
        </Label>
      </div>

      {showNumericRules && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="min" className="text-sm">Minimum value</Label>
            <Input
              id="min"
              type="number"
              value={rules.min ?? ''}
              onChange={(e) => updateRule('min', e.target.value ? Number(e.target.value) : undefined)}
              placeholder="No minimum"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max" className="text-sm">Maximum value</Label>
            <Input
              id="max"
              type="number"
              value={rules.max ?? ''}
              onChange={(e) => updateRule('max', e.target.value ? Number(e.target.value) : undefined)}
              placeholder="No maximum"
            />
          </div>
        </div>
      )}

      {questionType === 'decimal' && (
        <div className="space-y-2">
          <Label htmlFor="decimals" className="text-sm">Decimal places</Label>
          <Input
            id="decimals"
            type="number"
            min="0"
            max="10"
            value={rules.decimals ?? ''}
            onChange={(e) => updateRule('decimals', e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Any"
          />
        </div>
      )}

      {showTextRules && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="minLength" className="text-sm">Min characters</Label>
            <Input
              id="minLength"
              type="number"
              value={rules.minLength ?? ''}
              onChange={(e) => updateRule('minLength', e.target.value ? Number(e.target.value) : undefined)}
              placeholder="No minimum"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxLength" className="text-sm">Max characters</Label>
            <Input
              id="maxLength"
              type="number"
              value={rules.maxLength ?? ''}
              onChange={(e) => updateRule('maxLength', e.target.value ? Number(e.target.value) : undefined)}
              placeholder="No maximum"
            />
          </div>
        </div>
      )}

      {showTextRules && (
        <div className="space-y-2">
          <Label htmlFor="pattern" className="text-sm">Pattern (regex)</Label>
          <Input
            id="pattern"
            value={rules.pattern ?? ''}
            onChange={(e) => updateRule('pattern', e.target.value || undefined)}
            placeholder="e.g., ^[A-Z]{3}$"
          />
        </div>
      )}

      {showDateRules && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="minDate" className="text-sm">Minimum date</Label>
            <Input
              id="minDate"
              type="date"
              value={rules.minDate ?? ''}
              onChange={(e) => updateRule('minDate', e.target.value || undefined)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxDate" className="text-sm">Maximum date</Label>
            <Input
              id="maxDate"
              type="date"
              value={rules.maxDate ?? ''}
              onChange={(e) => updateRule('maxDate', e.target.value || undefined)}
            />
          </div>
        </div>
      )}

      {showFileRules && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fileTypes" className="text-sm">Allowed file types</Label>
            <Input
              id="fileTypes"
              value={rules.fileTypes?.join(', ') ?? ''}
              onChange={(e) => updateRule('fileTypes', e.target.value ? e.target.value.split(',').map(t => t.trim()) : undefined)}
              placeholder="e.g., .jpg, .png, .pdf"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxFileSize" className="text-sm">Max file size (MB)</Label>
            <Input
              id="maxFileSize"
              type="number"
              step="0.1"
              value={rules.maxFileSize ? rules.maxFileSize / (1024 * 1024) : ''}
              onChange={(e) => updateRule('maxFileSize', e.target.value ? Number(e.target.value) * 1024 * 1024 : undefined)}
              placeholder="No limit"
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="customMessage" className="text-sm">Custom error message</Label>
        <Input
          id="customMessage"
          value={rules.customMessage ?? ''}
          onChange={(e) => updateRule('customMessage', e.target.value || undefined)}
          placeholder="Optional custom validation message"
        />
      </div>
    </div>
  );
}
