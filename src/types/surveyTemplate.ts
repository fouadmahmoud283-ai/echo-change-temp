import { QuestionType, ValidationRules } from './survey';

export interface QuestionTemplate {
  question_text: string;
  question_text_ar?: string;
  question_type: QuestionType;
  options?: string[];
  options_ar?: string[];
  is_required: boolean;
  hint?: string;
  hint_ar?: string;
  validation_rules?: ValidationRules;
  metadata?: Record<string, any>;
}

export interface SurveyTemplate {
  id: string;
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  category: 'health' | 'demographics' | 'satisfaction' | 'impact' | 'registration';
  tags: string[];
  source: string;
  estimated_time: number; // minutes
  questions: QuestionTemplate[];
  icon?: string;
}

export type SurveyCategory = SurveyTemplate['category'];

export interface SurveyLibraryFilters {
  search: string;
  category: SurveyCategory | 'all';
}
