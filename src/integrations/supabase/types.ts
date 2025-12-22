export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      beneficiaries: {
        Row: {
          category: string | null
          count: number | null
          created_at: string
          demographics: Json | null
          description: string | null
          group_name: string
          id: string
          location: string | null
          project_id: string | null
          sdgs: string[] | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          count?: number | null
          created_at?: string
          demographics?: Json | null
          description?: string | null
          group_name: string
          id?: string
          location?: string | null
          project_id?: string | null
          sdgs?: string[] | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          count?: number | null
          created_at?: string
          demographics?: Json | null
          description?: string | null
          group_name?: string
          id?: string
          location?: string | null
          project_id?: string | null
          sdgs?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "beneficiaries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_beneficiaries_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_beneficiaries_project_id"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_analyses: {
        Row: {
          analysis_name: string
          analysis_type: string
          created_at: string
          created_by: string | null
          discount_rate: number | null
          id: string
          intervention_ids: Json
          perspective: string
          project_id: string
          results: Json | null
          sensitivity_analysis: Json | null
          time_horizon: string
          updated_at: string
        }
        Insert: {
          analysis_name: string
          analysis_type: string
          created_at?: string
          created_by?: string | null
          discount_rate?: number | null
          id?: string
          intervention_ids?: Json
          perspective?: string
          project_id: string
          results?: Json | null
          sensitivity_analysis?: Json | null
          time_horizon?: string
          updated_at?: string
        }
        Update: {
          analysis_name?: string
          analysis_type?: string
          created_at?: string
          created_by?: string | null
          discount_rate?: number | null
          id?: string
          intervention_ids?: Json
          perspective?: string
          project_id?: string
          results?: Json | null
          sensitivity_analysis?: Json | null
          time_horizon?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cea_analyses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_comparisons: {
        Row: {
          analysis_id: string
          comparison_results: Json | null
          created_at: string
          icer: number | null
          id: string
          intervention_a_id: string
          intervention_b_id: string
          recommendation: string | null
        }
        Insert: {
          analysis_id: string
          comparison_results?: Json | null
          created_at?: string
          icer?: number | null
          id?: string
          intervention_a_id: string
          intervention_b_id: string
          recommendation?: string | null
        }
        Update: {
          analysis_id?: string
          comparison_results?: Json | null
          created_at?: string
          icer?: number | null
          id?: string
          intervention_a_id?: string
          intervention_b_id?: string
          recommendation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cea_comparisons_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "cea_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cea_comparisons_intervention_a_id_fkey"
            columns: ["intervention_a_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cea_comparisons_intervention_b_id_fkey"
            columns: ["intervention_b_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_daly_parameters: {
        Row: {
          age_at_onset: number
          age_weighting_enabled: boolean | null
          condition_name: string
          created_at: string | null
          disability_weight: number
          discount_rate: number | null
          duration_years: number
          id: string
          incidence_rate: number | null
          intervention_id: string
          life_expectancy: number | null
          mortality_rate: number | null
          updated_at: string | null
        }
        Insert: {
          age_at_onset: number
          age_weighting_enabled?: boolean | null
          condition_name: string
          created_at?: string | null
          disability_weight: number
          discount_rate?: number | null
          duration_years: number
          id?: string
          incidence_rate?: number | null
          intervention_id: string
          life_expectancy?: number | null
          mortality_rate?: number | null
          updated_at?: string | null
        }
        Update: {
          age_at_onset?: number
          age_weighting_enabled?: boolean | null
          condition_name?: string
          created_at?: string | null
          disability_weight?: number
          discount_rate?: number | null
          duration_years?: number
          id?: string
          incidence_rate?: number | null
          intervention_id?: string
          life_expectancy?: number | null
          mortality_rate?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cea_daly_parameters_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_intervention_costs: {
        Row: {
          amount: number
          cost_category: string
          created_at: string
          description: string | null
          id: string
          intervention_id: string
          linked_expense_id: string | null
          time_period: string
        }
        Insert: {
          amount: number
          cost_category: string
          created_at?: string
          description?: string | null
          id?: string
          intervention_id: string
          linked_expense_id?: string | null
          time_period?: string
        }
        Update: {
          amount?: number
          cost_category?: string
          created_at?: string
          description?: string | null
          id?: string
          intervention_id?: string
          linked_expense_id?: string | null
          time_period?: string
        }
        Relationships: [
          {
            foreignKeyName: "cea_intervention_costs_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cea_intervention_costs_linked_expense_id_fkey"
            columns: ["linked_expense_id"]
            isOneToOne: false
            referencedRelation: "financial_expenses"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_intervention_outcomes: {
        Row: {
          actual_value: number | null
          baseline_value: number | null
          created_at: string
          data_source: string | null
          id: string
          intervention_id: string
          linked_indicator_id: string | null
          measurement_date: string | null
          outcome_measure: string
          outcome_type: string
          target_value: number | null
          unit: string
          updated_at: string
        }
        Insert: {
          actual_value?: number | null
          baseline_value?: number | null
          created_at?: string
          data_source?: string | null
          id?: string
          intervention_id: string
          linked_indicator_id?: string | null
          measurement_date?: string | null
          outcome_measure: string
          outcome_type: string
          target_value?: number | null
          unit: string
          updated_at?: string
        }
        Update: {
          actual_value?: number | null
          baseline_value?: number | null
          created_at?: string
          data_source?: string | null
          id?: string
          intervention_id?: string
          linked_indicator_id?: string | null
          measurement_date?: string | null
          outcome_measure?: string
          outcome_type?: string
          target_value?: number | null
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cea_intervention_outcomes_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cea_intervention_outcomes_linked_indicator_id_fkey"
            columns: ["linked_indicator_id"]
            isOneToOne: false
            referencedRelation: "indicators"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_interventions: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          description_ar: string | null
          end_date: string | null
          id: string
          intervention_type: string
          name: string
          name_ar: string | null
          project_id: string
          start_date: string | null
          status: string
          target_population: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_ar?: string | null
          end_date?: string | null
          id?: string
          intervention_type: string
          name: string
          name_ar?: string | null
          project_id: string
          start_date?: string | null
          status?: string
          target_population?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_ar?: string | null
          end_date?: string | null
          id?: string
          intervention_type?: string
          name?: string
          name_ar?: string | null
          project_id?: string
          start_date?: string | null
          status?: string
          target_population?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cea_interventions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cea_qaly_parameters: {
        Row: {
          baseline_utility: number | null
          created_at: string | null
          duration_years: number
          health_state_name: string
          id: string
          intervention_id: string
          measurement_method: string | null
          population_affected: number | null
          updated_at: string | null
          utility_score: number
        }
        Insert: {
          baseline_utility?: number | null
          created_at?: string | null
          duration_years: number
          health_state_name: string
          id?: string
          intervention_id: string
          measurement_method?: string | null
          population_affected?: number | null
          updated_at?: string | null
          utility_score: number
        }
        Update: {
          baseline_utility?: number | null
          created_at?: string | null
          duration_years?: number
          health_state_name?: string
          id?: string
          intervention_id?: string
          measurement_method?: string | null
          population_affected?: number | null
          updated_at?: string | null
          utility_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "cea_qaly_parameters_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      daly_disability_weights_library: {
        Row: {
          condition_category: string
          condition_name: string
          created_at: string | null
          description: string | null
          disability_weight: number
          id: string
          severity_level: string | null
          source: string | null
        }
        Insert: {
          condition_category: string
          condition_name: string
          created_at?: string | null
          description?: string | null
          disability_weight: number
          id?: string
          severity_level?: string | null
          source?: string | null
        }
        Update: {
          condition_category?: string
          condition_name?: string
          created_at?: string | null
          description?: string | null
          disability_weight?: number
          id?: string
          severity_level?: string | null
          source?: string | null
        }
        Relationships: []
      }
      financial_expenses: {
        Row: {
          added_by: string | null
          amount: number
          category: string
          created_at: string
          date: string
          description: string
          id: string
          linked_activity_id: string | null
          payment_type: string
          project_id: string
          receipt_url: string | null
          updated_at: string
        }
        Insert: {
          added_by?: string | null
          amount: number
          category: string
          created_at?: string
          date?: string
          description: string
          id?: string
          linked_activity_id?: string | null
          payment_type: string
          project_id: string
          receipt_url?: string | null
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          amount?: number
          category?: string
          created_at?: string
          date?: string
          description?: string
          id?: string
          linked_activity_id?: string | null
          payment_type?: string
          project_id?: string
          receipt_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_expenses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_income: {
        Row: {
          amount: number
          attachment_url: string | null
          created_at: string
          date: string
          description: string
          id: string
          project_id: string
          source: string
          updated_at: string
        }
        Insert: {
          amount: number
          attachment_url?: string | null
          created_at?: string
          date?: string
          description: string
          id?: string
          project_id: string
          source: string
          updated_at?: string
        }
        Update: {
          amount?: number
          attachment_url?: string | null
          created_at?: string
          date?: string
          description?: string
          id?: string
          project_id?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_income_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      indicator_calculation_history: {
        Row: {
          calculated_at: string
          calculation_method: string | null
          contributing_responses: Json | null
          id: string
          indicator_id: string
          new_value: string | null
          previous_value: string | null
          triggered_by: string | null
        }
        Insert: {
          calculated_at?: string
          calculation_method?: string | null
          contributing_responses?: Json | null
          id?: string
          indicator_id: string
          new_value?: string | null
          previous_value?: string | null
          triggered_by?: string | null
        }
        Update: {
          calculated_at?: string
          calculation_method?: string | null
          contributing_responses?: Json | null
          id?: string
          indicator_id?: string
          new_value?: string | null
          previous_value?: string | null
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "indicator_calculation_history_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "indicators"
            referencedColumns: ["id"]
          },
        ]
      }
      indicator_question_links: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          indicator_id: string
          question_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          indicator_id: string
          question_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          indicator_id?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicator_question_links_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "indicators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicator_question_links_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "survey_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      indicators: {
        Row: {
          actual_value: string | null
          auto_calculate: boolean | null
          calculation_source: string | null
          calculation_type: string | null
          created_at: string
          description: string | null
          esg_indicator: string | null
          id: string
          iris_indicator: string | null
          last_calculated_at: string | null
          name: string
          project_id: string | null
          sdg_indicator: string | null
          source_library: string | null
          target_value: string | null
          type: Database["public"]["Enums"]["indicator_type"]
          unit: string | null
          updated_at: string
        }
        Insert: {
          actual_value?: string | null
          auto_calculate?: boolean | null
          calculation_source?: string | null
          calculation_type?: string | null
          created_at?: string
          description?: string | null
          esg_indicator?: string | null
          id?: string
          iris_indicator?: string | null
          last_calculated_at?: string | null
          name: string
          project_id?: string | null
          sdg_indicator?: string | null
          source_library?: string | null
          target_value?: string | null
          type: Database["public"]["Enums"]["indicator_type"]
          unit?: string | null
          updated_at?: string
        }
        Update: {
          actual_value?: string | null
          auto_calculate?: boolean | null
          calculation_source?: string | null
          calculation_type?: string | null
          created_at?: string
          description?: string | null
          esg_indicator?: string | null
          id?: string
          iris_indicator?: string | null
          last_calculated_at?: string | null
          name?: string
          project_id?: string | null
          sdg_indicator?: string | null
          source_library?: string | null
          target_value?: string | null
          type?: Database["public"]["Enums"]["indicator_type"]
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_indicators_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicators_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_history: {
        Row: {
          action: string
          created_at: string | null
          id: string
          metadata: Json | null
          performed_at: string | null
          performed_by: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          performed_at?: string | null
          performed_by?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          performed_at?: string | null
          performed_by?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      logframe: {
        Row: {
          assumptions: string | null
          created_at: string
          description: string | null
          id: string
          linked_indicator_id: string | null
          means_of_verification: string | null
          name: string
          order_index: number | null
          parent_id: string | null
          position_x: number | null
          position_y: number | null
          project_id: string
          type: string
          updated_at: string
        }
        Insert: {
          assumptions?: string | null
          created_at?: string
          description?: string | null
          id?: string
          linked_indicator_id?: string | null
          means_of_verification?: string | null
          name: string
          order_index?: number | null
          parent_id?: string | null
          position_x?: number | null
          position_y?: number | null
          project_id: string
          type: string
          updated_at?: string
        }
        Update: {
          assumptions?: string | null
          created_at?: string
          description?: string | null
          id?: string
          linked_indicator_id?: string | null
          means_of_verification?: string | null
          name?: string
          order_index?: number | null
          parent_id?: string | null
          position_x?: number | null
          position_y?: number | null
          project_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_logframe_indicator"
            columns: ["linked_indicator_id"]
            isOneToOne: false
            referencedRelation: "indicators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_logframe_parent"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "logframe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_logframe_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "logframe_linked_indicator_id_fkey"
            columns: ["linked_indicator_id"]
            isOneToOne: false
            referencedRelation: "indicators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "logframe_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          email_enabled: boolean
          id: string
          in_app_enabled: boolean
          notification_types: Json
          push_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          notification_types?: Json
          push_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          notification_types?: Json
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          metadata: Json | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          metadata?: Json | null
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          metadata?: Json | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      organization_roles: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string | null
          permissions: Json
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id?: string | null
          permissions?: Json
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string | null
          permissions?: Json
        }
        Relationships: [
          {
            foreignKeyName: "organization_roles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          max_projects: number | null
          max_users: number | null
          metadata: Json | null
          name: string
          status: string | null
          subscription_tier: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          max_projects?: number | null
          max_users?: number | null
          metadata?: Json | null
          name: string
          status?: string | null
          subscription_tier?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          max_projects?: number | null
          max_users?: number | null
          metadata?: Json | null
          name?: string
          status?: string | null
          subscription_tier?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          invitation_expires_at: string | null
          invitation_resent_count: number | null
          invitation_sent_at: string | null
          invitation_token: string | null
          job_title: string | null
          language_preference: string | null
          name: string
          notification_settings: Json | null
          organization: string | null
          organization_id: string | null
          phone: string | null
          profile_picture_url: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: string | null
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          invitation_expires_at?: string | null
          invitation_resent_count?: number | null
          invitation_sent_at?: string | null
          invitation_token?: string | null
          job_title?: string | null
          language_preference?: string | null
          name: string
          notification_settings?: Json | null
          organization?: string | null
          organization_id?: string | null
          phone?: string | null
          profile_picture_url?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: string | null
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invitation_expires_at?: string | null
          invitation_resent_count?: number | null
          invitation_sent_at?: string | null
          invitation_token?: string | null
          job_title?: string | null
          language_preference?: string | null
          name?: string
          notification_settings?: Json | null
          organization?: string | null
          organization_id?: string | null
          phone?: string | null
          profile_picture_url?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: string | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      project_documents: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          project_id: string | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          project_id?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          project_id?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_project_documents_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_project_documents_uploaded_by"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_team: {
        Row: {
          id: string
          joined_at: string
          project_id: string | null
          responsibilities: string[] | null
          role_id: string
          user_id: string | null
        }
        Insert: {
          id?: string
          joined_at?: string
          project_id?: string | null
          responsibilities?: string[] | null
          role_id: string
          user_id?: string | null
        }
        Update: {
          id?: string
          joined_at?: string
          project_id?: string | null
          responsibilities?: string[] | null
          role_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_project_team_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_project_team_user"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "project_team_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_team_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget: number | null
          created_at: string
          created_by: string | null
          currency: string | null
          description: string | null
          donor: string | null
          end_date: string
          id: string
          location: Json | null
          name: string
          sdgs: number[] | null
          start_date: string
          status: Database["public"]["Enums"]["project_status"] | null
          updated_at: string
        }
        Insert: {
          budget?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          donor?: string | null
          end_date: string
          id?: string
          location?: Json | null
          name: string
          sdgs?: number[] | null
          start_date: string
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string
        }
        Update: {
          budget?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          donor?: string | null
          end_date?: string
          id?: string
          location?: Json | null
          name?: string
          sdgs?: number[] | null
          start_date?: string
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_projects_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      qaly_utility_weights_library: {
        Row: {
          created_at: string | null
          description: string | null
          health_state_name: string
          id: string
          measurement_instrument: string | null
          source: string | null
          utility_score: number
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          health_state_name: string
          id?: string
          measurement_instrument?: string | null
          source?: string | null
          utility_score: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          health_state_name?: string
          id?: string
          measurement_instrument?: string | null
          source?: string | null
          utility_score?: number
        }
        Relationships: []
      }
      question_library: {
        Row: {
          category: string
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          options: Json | null
          options_ar: Json | null
          question_text: string
          question_text_ar: string | null
          question_type: string
          tags: string[] | null
          title: string
          title_ar: string | null
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          options?: Json | null
          options_ar?: Json | null
          question_text: string
          question_text_ar?: string | null
          question_type: string
          tags?: string[] | null
          title: string
          title_ar?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          options?: Json | null
          options_ar?: Json | null
          question_text?: string
          question_text_ar?: string | null
          question_type?: string
          tags?: string[] | null
          title?: string
          title_ar?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      report_schedules: {
        Row: {
          created_at: string | null
          created_by: string | null
          frequency: string
          id: string
          is_active: boolean | null
          last_run_date: string | null
          next_run_date: string | null
          project_id: string | null
          recipients: string[]
          report_template_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          frequency: string
          id?: string
          is_active?: boolean | null
          last_run_date?: string | null
          next_run_date?: string | null
          project_id?: string | null
          recipients: string[]
          report_template_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          frequency?: string
          id?: string
          is_active?: boolean | null
          last_run_date?: string | null
          next_run_date?: string | null
          project_id?: string | null
          recipients?: string[]
          report_template_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "report_schedules_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_schedules_report_template_id_fkey"
            columns: ["report_template_id"]
            isOneToOne: false
            referencedRelation: "report_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      report_share_views: {
        Row: {
          id: string
          metadata: Json | null
          share_id: string
          user_agent: string | null
          viewed_at: string | null
          viewer_email: string | null
          viewer_ip: unknown
        }
        Insert: {
          id?: string
          metadata?: Json | null
          share_id: string
          user_agent?: string | null
          viewed_at?: string | null
          viewer_email?: string | null
          viewer_ip?: unknown
        }
        Update: {
          id?: string
          metadata?: Json | null
          share_id?: string
          user_agent?: string | null
          viewed_at?: string | null
          viewer_email?: string | null
          viewer_ip?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "report_share_views_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "report_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      report_shares: {
        Row: {
          allowed_emails: string[] | null
          created_at: string | null
          created_by: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          password_hash: string | null
          report_id: string
          share_token: string
          share_type: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          allowed_emails?: string[] | null
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          password_hash?: string | null
          report_id: string
          share_token: string
          share_type?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          allowed_emails?: string[] | null
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          password_hash?: string | null
          report_id?: string
          share_token?: string
          share_type?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "report_shares_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "saved_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      report_templates: {
        Row: {
          created_at: string | null
          created_by: string | null
          default_filters: Json | null
          description: string | null
          id: string
          is_system: boolean | null
          name: string
          organization_id: string | null
          sections: Json
          template_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          default_filters?: Json | null
          description?: string | null
          id?: string
          is_system?: boolean | null
          name: string
          organization_id?: string | null
          sections?: Json
          template_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          default_filters?: Json | null
          description?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
          organization_id?: string | null
          sections?: Json
          template_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "report_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          file_url: string | null
          id: string
          name: string
          project_id: string
          status: string | null
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          name: string
          project_id: string
          status?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          name?: string
          project_id?: string
          status?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_reports_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_reports_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          id: string
          name: string
          permissions: Json
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          permissions?: Json
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          permissions?: Json
        }
        Relationships: []
      }
      saved_reports: {
        Row: {
          ai_narrative: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          description: string | null
          filters: Json
          id: string
          is_favorite: boolean | null
          project_id: string
          published_at: string | null
          status: string | null
          title: string
          updated_at: string
          version: number | null
        }
        Insert: {
          ai_narrative?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          filters?: Json
          id?: string
          is_favorite?: boolean | null
          project_id: string
          published_at?: string | null
          status?: string | null
          title: string
          updated_at?: string
          version?: number | null
        }
        Update: {
          ai_narrative?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          filters?: Json
          id?: string
          is_favorite?: boolean | null
          project_id?: string
          published_at?: string | null
          status?: string | null
          title?: string
          updated_at?: string
          version?: number | null
        }
        Relationships: []
      }
      survey_answers: {
        Row: {
          answer_value: Json
          created_at: string
          id: string
          question_id: string
          response_id: string
        }
        Insert: {
          answer_value?: Json
          created_at?: string
          id?: string
          question_id: string
          response_id: string
        }
        Update: {
          answer_value?: Json
          created_at?: string
          id?: string
          question_id?: string
          response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "survey_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_answers_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "survey_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_coded_segments: {
        Row: {
          coded_by: string | null
          created_at: string
          end_position: number
          id: string
          notes: string | null
          question_id: string
          response_id: string
          sentiment: string | null
          start_position: number
          text_segment: string
          theme_id: string
        }
        Insert: {
          coded_by?: string | null
          created_at?: string
          end_position: number
          id?: string
          notes?: string | null
          question_id: string
          response_id: string
          sentiment?: string | null
          start_position: number
          text_segment: string
          theme_id: string
        }
        Update: {
          coded_by?: string | null
          created_at?: string
          end_position?: number
          id?: string
          notes?: string | null
          question_id?: string
          response_id?: string
          sentiment?: string | null
          start_position?: number
          text_segment?: string
          theme_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_coded_segments_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "survey_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_coded_segments_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "survey_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_coded_segments_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "survey_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_qualitative_insights: {
        Row: {
          content: Json
          expires_at: string | null
          generated_at: string
          generated_by: string | null
          id: string
          insight_type: string
          question_id: string | null
          survey_id: string
        }
        Insert: {
          content?: Json
          expires_at?: string | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          insight_type: string
          question_id?: string | null
          survey_id: string
        }
        Update: {
          content?: Json
          expires_at?: string | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          insight_type?: string
          question_id?: string | null
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_qualitative_insights_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "survey_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_qualitative_insights_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_questions: {
        Row: {
          appearance: string | null
          conditional_logic: Json | null
          created_at: string
          hint: string | null
          id: string
          is_required: boolean | null
          metadata: Json | null
          options: Json | null
          order_index: number | null
          question_text: string
          question_type: string
          survey_id: string
          validation_rules: Json | null
        }
        Insert: {
          appearance?: string | null
          conditional_logic?: Json | null
          created_at?: string
          hint?: string | null
          id?: string
          is_required?: boolean | null
          metadata?: Json | null
          options?: Json | null
          order_index?: number | null
          question_text: string
          question_type: string
          survey_id: string
          validation_rules?: Json | null
        }
        Update: {
          appearance?: string | null
          conditional_logic?: Json | null
          created_at?: string
          hint?: string | null
          id?: string
          is_required?: boolean | null
          metadata?: Json | null
          options?: Json | null
          order_index?: number | null
          question_text?: string
          question_type?: string
          survey_id?: string
          validation_rules?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_survey_questions_survey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_responses: {
        Row: {
          id: string
          responses: Json
          submitted_at: string
          submitted_by: string | null
          survey_id: string | null
        }
        Insert: {
          id?: string
          responses?: Json
          submitted_at?: string
          submitted_by?: string | null
          survey_id?: string | null
        }
        Update: {
          id?: string
          responses?: Json
          submitted_at?: string
          submitted_by?: string | null
          survey_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_survey_responses_submitted_by"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_survey_responses_survey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_responses_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_saved_queries: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          query_config: Json
          survey_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          query_config?: Json
          survey_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          query_config?: Json
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_saved_queries_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_template_questions: {
        Row: {
          created_at: string | null
          hint: string | null
          hint_ar: string | null
          id: string
          is_required: boolean | null
          metadata: Json | null
          options: Json | null
          options_ar: Json | null
          order_index: number | null
          question_text: string
          question_text_ar: string | null
          question_type: string
          template_id: string
          validation_rules: Json | null
        }
        Insert: {
          created_at?: string | null
          hint?: string | null
          hint_ar?: string | null
          id?: string
          is_required?: boolean | null
          metadata?: Json | null
          options?: Json | null
          options_ar?: Json | null
          order_index?: number | null
          question_text: string
          question_text_ar?: string | null
          question_type: string
          template_id: string
          validation_rules?: Json | null
        }
        Update: {
          created_at?: string | null
          hint?: string | null
          hint_ar?: string | null
          id?: string
          is_required?: boolean | null
          metadata?: Json | null
          options?: Json | null
          options_ar?: Json | null
          order_index?: number | null
          question_text?: string
          question_text_ar?: string | null
          question_type?: string
          template_id?: string
          validation_rules?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "survey_template_questions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "survey_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_templates: {
        Row: {
          category: string
          created_at: string | null
          created_by: string | null
          description: string | null
          description_ar: string | null
          estimated_time: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          is_system: boolean | null
          name: string
          name_ar: string | null
          source: string | null
          tags: string[] | null
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          description_ar?: string | null
          estimated_time?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_system?: boolean | null
          name: string
          name_ar?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          description_ar?: string | null
          estimated_time?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_system?: boolean | null
          name?: string
          name_ar?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      survey_themes: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          description: string | null
          description_ar: string | null
          id: string
          name: string
          name_ar: string | null
          parent_id: string | null
          survey_id: string
          updated_at: string
        }
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_ar?: string | null
          id?: string
          name: string
          name_ar?: string | null
          parent_id?: string | null
          survey_id: string
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_ar?: string | null
          id?: string
          name?: string
          name_ar?: string | null
          parent_id?: string | null
          survey_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_themes_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "survey_themes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_themes_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      surveys: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          project_id: string | null
          questions: Json
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          project_id?: string | null
          questions?: Json
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          project_id?: string | null
          questions?: Json
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_surveys_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_surveys_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "surveys_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      system_roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          permissions: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          permissions?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          permissions?: Json
          updated_at?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      system_user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          id: string
          system_role_id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          system_role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          system_role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_user_roles_system_role_id_fkey"
            columns: ["system_role_id"]
            isOneToOne: false
            referencedRelation: "system_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          id: string
          role_id: string | null
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role_id?: string | null
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "organization_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      wellbeing_frameworks: {
        Row: {
          created_at: string | null
          description: string | null
          dimensions: Json
          framework_type: string
          id: string
          name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          dimensions?: Json
          framework_type: string
          id?: string
          name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          dimensions?: Json
          framework_type?: string
          id?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      wellbeing_indicators: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          dimension: string
          framework_id: string | null
          id: string
          indicator_name: string
          intervention_id: string | null
          measurement_scale: string | null
          project_id: string
          target_value: number | null
          unit: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          dimension: string
          framework_id?: string | null
          id?: string
          indicator_name: string
          intervention_id?: string | null
          measurement_scale?: string | null
          project_id: string
          target_value?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          dimension?: string
          framework_id?: string | null
          id?: string
          indicator_name?: string
          intervention_id?: string | null
          measurement_scale?: string | null
          project_id?: string
          target_value?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wellbeing_indicators_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "wellbeing_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wellbeing_indicators_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "cea_interventions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wellbeing_indicators_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      wellbeing_measurements: {
        Row: {
          beneficiary_id: string | null
          created_at: string | null
          id: string
          indicator_id: string
          measured_by: string | null
          measured_value: number
          measurement_date: string | null
          metadata: Json | null
          notes: string | null
        }
        Insert: {
          beneficiary_id?: string | null
          created_at?: string | null
          id?: string
          indicator_id: string
          measured_by?: string | null
          measured_value: number
          measurement_date?: string | null
          metadata?: Json | null
          notes?: string | null
        }
        Update: {
          beneficiary_id?: string | null
          created_at?: string | null
          id?: string
          indicator_id?: string
          measured_by?: string | null
          measured_value?: number
          measurement_date?: string | null
          metadata?: Json | null
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wellbeing_measurements_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wellbeing_measurements_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "wellbeing_indicators"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_indicator_from_surveys: {
        Args: { p_indicator_id: string }
        Returns: undefined
      }
      delete_logframe_cascade: {
        Args: { logframe_id: string }
        Returns: undefined
      }
      get_user_display_roles: {
        Args: { check_user_id: string }
        Returns: {
          role_id: string
          role_name: string
          role_type: string
        }[]
      }
      is_org_admin: {
        Args: { check_org_id: string; check_user_id: string }
        Returns: boolean
      }
      is_system_admin: { Args: { check_user_id: string }; Returns: boolean }
    }
    Enums: {
      indicator_type: "numeric" | "percentage" | "qualitative" | "text"
      project_status:
        | "planning"
        | "active"
        | "completed"
        | "on_hold"
        | "cancelled"
      survey_question_type:
        | "text"
        | "multiple_choice"
        | "scale"
        | "numeric"
        | "date"
      user_role:
        | "admin"
        | "project_manager"
        | "field_staff"
        | "donor"
        | "org_admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      indicator_type: ["numeric", "percentage", "qualitative", "text"],
      project_status: [
        "planning",
        "active",
        "completed",
        "on_hold",
        "cancelled",
      ],
      survey_question_type: [
        "text",
        "multiple_choice",
        "scale",
        "numeric",
        "date",
      ],
      user_role: [
        "admin",
        "project_manager",
        "field_staff",
        "donor",
        "org_admin",
      ],
    },
  },
} as const
