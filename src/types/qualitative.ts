// Qualitative Analysis Types

export interface SurveyTheme {
  id: string;
  survey_id: string;
  name: string;
  name_ar?: string;
  description?: string;
  description_ar?: string;
  color: string;
  parent_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  children?: SurveyTheme[];
}

export interface CodedSegment {
  id: string;
  theme_id: string;
  response_id: string;
  question_id: string;
  text_segment: string;
  start_position: number;
  end_position: number;
  notes?: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  coded_by?: string;
  created_at: string;
  theme?: SurveyTheme;
}

export interface QualitativeInsight {
  id: string;
  survey_id: string;
  question_id?: string;
  insight_type: 'themes' | 'sentiment' | 'summary' | 'key_phrases';
  content: any;
  generated_by?: string;
  generated_at: string;
  expires_at?: string;
}

export interface SavedQuery {
  id: string;
  survey_id: string;
  name: string;
  query_config: QueryConfig;
  created_by?: string;
  created_at: string;
}

export interface QueryConfig {
  searchText?: string;
  themeIds?: string[];
  sentiments?: ('positive' | 'neutral' | 'negative')[];
  questionIds?: string[];
  dateFrom?: string;
  dateTo?: string;
  operator?: 'AND' | 'OR';
}

export interface WordFrequency {
  word: string;
  count: number;
  percentage: number;
}

export interface SentimentResult {
  sentiment: 'positive' | 'neutral' | 'negative';
  confidence: number;
  text: string;
}

export interface ThemeDetectionResult {
  name: string;
  name_ar?: string;
  description: string;
  description_ar?: string;
  examples: string[];
  frequency: number;
}

export interface AIAnalysisResult {
  themes?: ThemeDetectionResult[];
  sentiment?: {
    overall: 'positive' | 'neutral' | 'negative';
    breakdown: { positive: number; neutral: number; negative: number };
    details: SentimentResult[];
  };
  keyPhrases?: { phrase: string; frequency: number }[];
  summary?: {
    en: string;
    ar: string;
  };
}
