// Unified Survey Type Definitions
// This file contains all survey-related types used across the application

export type QuestionType = 
  // Basic types
  | 'text'
  | 'numeric'
  | 'decimal'
  | 'percentage'
  | 'date'
  | 'time'
  | 'datetime'
  // Selection types
  | 'yes_no'
  | 'multiple_choice'
  | 'checkbox'
  | 'rating'
  | 'ranking'
  | 'acknowledge'
  | 'likert_scale'
  // Location & Media types
  | 'geolocation'
  | 'photo'
  | 'audio'
  | 'video'
  | 'file'
  | 'signature'
  // Advanced types
  | 'matrix'
  | 'calculate'
  | 'range'
  | 'note'
  | 'hidden';

export interface ValidationRules {
  // Numeric validation
  min?: number;
  max?: number;
  decimals?: number;
  // Text validation
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  // Date validation
  minDate?: string;
  maxDate?: string;
  // File validation
  fileTypes?: string[];
  maxFileSize?: number; // in bytes
  // General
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
  section_id?: string;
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

export interface SurveySection {
  id: string;
  survey_id: string;
  title: string;
  description?: string;
  order_index: number;
  is_repeatable?: boolean;
}

export interface SurveySettings {
  // Access control
  allow_anonymous?: boolean;
  require_authentication?: boolean;
  allowed_roles?: string[];
  // Scheduling
  start_date?: string;
  end_date?: string;
  // Response options
  allow_multiple_responses?: boolean;
  show_progress_bar?: boolean;
  randomize_questions?: boolean;
  // Notifications
  send_confirmation_email?: boolean;
  notify_on_submission?: boolean;
  notification_emails?: string[];
  // Display options
  questions_per_page?: number;
  show_question_numbers?: boolean;
  theme?: string;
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
  sections?: SurveySection[];
  settings?: SurveySettings;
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

// Question metadata for different types
export interface QuestionMetadata {
  // Rating
  ratingMax?: number;
  ratingIcon?: 'star' | 'heart' | 'thumbs';
  // Range
  rangeMin?: number;
  rangeMax?: number;
  rangeStep?: number;
  // Calculate
  formula?: string;
  // Matrix
  matrixRows?: string[];
  matrixColumns?: string[];
  matrixType?: 'select_one' | 'select_multiple' | 'text';
  // File
  fileTypes?: string[];
  maxFileSize?: number;
}

// Helper function to get localized question type label
export function getQuestionTypeLabel(type: QuestionType, language: string): string {
  const labels: Record<QuestionType, { en: string; ar: string }> = {
    // Basic types
    text: { en: 'Text', ar: 'نص' },
    numeric: { en: 'Number', ar: 'رقم' },
    decimal: { en: 'Decimal', ar: 'رقم عشري' },
    percentage: { en: 'Percentage', ar: 'نسبة مئوية' },
    date: { en: 'Date', ar: 'تاريخ' },
    time: { en: 'Time', ar: 'وقت' },
    datetime: { en: 'Date & Time', ar: 'تاريخ ووقت' },
    // Selection types
    yes_no: { en: 'Yes/No', ar: 'نعم/لا' },
    multiple_choice: { en: 'Multiple Choice', ar: 'اختيار متعدد' },
    checkbox: { en: 'Checkbox', ar: 'مربع اختيار' },
    rating: { en: 'Rating', ar: 'تقييم' },
    ranking: { en: 'Ranking', ar: 'ترتيب' },
    acknowledge: { en: 'Acknowledge', ar: 'إقرار' },
    likert_scale: { en: 'Likert Scale', ar: 'مقياس ليكرت' },
    // Location & Media
    geolocation: { en: 'Geolocation', ar: 'موقع جغرافي' },
    photo: { en: 'Photo', ar: 'صورة' },
    audio: { en: 'Audio', ar: 'صوت' },
    video: { en: 'Video', ar: 'فيديو' },
    file: { en: 'File Upload', ar: 'تحميل ملف' },
    signature: { en: 'Signature', ar: 'توقيع' },
    // Advanced
    matrix: { en: 'Matrix', ar: 'مصفوفة' },
    calculate: { en: 'Calculate', ar: 'حساب' },
    range: { en: 'Range', ar: 'نطاق' },
    note: { en: 'Note', ar: 'ملاحظة' },
    hidden: { en: 'Hidden', ar: 'مخفي' }
  };

  const label = labels[type];
  if (!label) {
    // Fallback for unknown types - capitalize the type name
    return type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ');
  }
  return language === 'en' ? label.en : label.ar;
}

// Helper function to check if question type needs options
export function questionTypeNeedsOptions(type: QuestionType): boolean {
  return ['multiple_choice', 'checkbox', 'likert_scale', 'rating', 'ranking'].includes(type);
}

// Helper function to get question type category
export function getQuestionTypeCategory(type: QuestionType): 'basic' | 'selection' | 'media' | 'advanced' {
  if (['text', 'numeric', 'decimal', 'percentage', 'date', 'time', 'datetime'].includes(type)) return 'basic';
  if (['yes_no', 'multiple_choice', 'checkbox', 'rating', 'ranking', 'acknowledge', 'likert_scale'].includes(type)) return 'selection';
  if (['geolocation', 'photo', 'audio', 'video', 'file', 'signature'].includes(type)) return 'media';
  return 'advanced';
}
