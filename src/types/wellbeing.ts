export interface WellbeingFramework {
  id: string;
  name: string;
  description?: string;
  framework_type: 'oecd_better_life' | 'who5' | 'custom';
  dimensions: WellbeingDimension[];
  created_at: string;
  updated_at: string;
}

export interface WellbeingDimension {
  name: string;
  description: string;
  weight: number;
}

export interface WellbeingIndicator {
  id: string;
  project_id: string;
  intervention_id?: string;
  framework_id?: string;
  dimension: string;
  indicator_name: string;
  description?: string;
  measurement_scale: string;
  target_value?: number;
  unit: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface WellbeingMeasurement {
  id: string;
  indicator_id: string;
  beneficiary_id?: string;
  measured_value: number;
  measurement_date: string;
  notes?: string;
  measured_by?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface WellbeingScore {
  dimension: string;
  currentScore: number;
  targetScore?: number;
  change?: number;
  measurementCount: number;
}

export interface WHO5Assessment {
  cheerful: number;
  calm: number;
  active: number;
  rested: number;
  interesting: number;
  totalScore: number;
  percentage: number;
}
