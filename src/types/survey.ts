// Unified Survey Type Definitions
// This file contains all survey-related types used across the application

export type QuestionType = 
  | 'text'
  | 'numeric'
  | 'percentage'
  | 'date'
  | 'yes_no'
  | 'multiple_choice'
  | 'checkbox'
  | 'likert_scale';

export interface ValidationRules {
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  required?: boolean;
  customMessage?: string;
}

export interface ConditionalLogic {
  showIf?: {
    questionId: string;
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than';
    value: any;
  }[];
  skipTo?: string; // Question ID to skip to
}

export interface SurveyQuestion {
  id: string;
  survey_id: string;
  question_text: string;
  question_type: QuestionType;
  options?: string[];
  is_required: boolean;
  order_index: number;
  hint?: string;
  validation_rules?: ValidationRules;
  appearance?: string;
  conditional_logic?: ConditionalLogic;
  metadata?: Record<string, any>;
  created_at?: string;
}

export interface Survey {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: 'draft' | 'published' | 'closed';
  created_by?: string;
  created_at: string;
  updated_at: string;
  questions?: SurveyQuestion[];
}

export interface SurveyResponse {
  id: string;
  survey_id: string;
  submitted_by?: string;
  submitted_at: string;
  survey_answers?: SurveyAnswer[];
}

export interface SurveyAnswer {
  id: string;
  response_id: string;
  question_id: string;
  answer_value: any;
  created_at?: string;
}

export interface CreateSurveyData {
  title: string;
  description?: string;
  project_id: string;
}

export interface CreateQuestionData {
  question_text: string;
  question_type: QuestionType;
  options?: string[];
  is_required: boolean;
  order_index: number;
  hint?: string;
  validation_rules?: ValidationRules;
  appearance?: string;
  conditional_logic?: ConditionalLogic;
  metadata?: Record<string, any>;
}

// Helper function to get localized question type label
export function getQuestionTypeLabel(type: QuestionType, language: string): string {
  const labels: Record<QuestionType, { en: string; ar: string }> = {
    text: { en: 'Text', ar: 'نص' },
    numeric: { en: 'Number', ar: 'رقم' },
    percentage: { en: 'Percentage', ar: 'نسبة مئوية' },
    date: { en: 'Date', ar: 'تاريخ' },
    yes_no: { en: 'Yes/No', ar: 'نعم/لا' },
    multiple_choice: { en: 'Multiple Choice', ar: 'اختيار متعدد' },
    checkbox: { en: 'Checkbox', ar: 'مربع اختيار' },
    likert_scale: { en: 'Likert Scale', ar: 'مقياس ليكرت' }
  };

  return language === 'en' ? labels[type].en : labels[type].ar;
}

// Helper function to check if question type needs options
export function questionTypeNeedsOptions(type: QuestionType): boolean {
  return ['multiple_choice', 'checkbox', 'likert_scale'].includes(type);
}
