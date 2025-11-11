export interface CEAIntervention {
  id: string;
  project_id: string;
  name: string;
  name_ar?: string;
  description?: string;
  description_ar?: string;
  intervention_type: 'program' | 'service' | 'activity' | 'policy';
  target_population?: number;
  status: 'planned' | 'active' | 'completed';
  start_date?: string;
  end_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CEAInterventionCost {
  id: string;
  intervention_id: string;
  linked_expense_id?: string;
  cost_category: 'direct' | 'indirect' | 'capital' | 'operating';
  amount: number;
  time_period: 'one-time' | 'monthly' | 'annual';
  description?: string;
  created_at: string;
}

export interface CEAInterventionOutcome {
  id: string;
  intervention_id: string;
  linked_indicator_id?: string;
  outcome_type: 'health' | 'education' | 'economic' | 'social' | 'other';
  outcome_measure: string;
  baseline_value?: number;
  target_value?: number;
  actual_value?: number;
  unit: string;
  measurement_date?: string;
  data_source?: string;
  created_at: string;
  updated_at: string;
}

export interface CEAAnalysis {
  id: string;
  project_id: string;
  analysis_name: string;
  analysis_type: 'single' | 'comparative' | 'incremental';
  intervention_ids: string[];
  time_horizon: '1_year' | '5_years' | 'lifetime';
  discount_rate: number;
  perspective: 'societal' | 'healthcare' | 'organizational';
  results: Record<string, any>;
  sensitivity_analysis: Record<string, any>;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CEAComparison {
  id: string;
  analysis_id: string;
  intervention_a_id: string;
  intervention_b_id: string;
  icer?: number;
  comparison_results: Record<string, any>;
  recommendation?: string;
  created_at: string;
}
