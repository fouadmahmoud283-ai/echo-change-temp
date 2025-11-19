import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface QALYParameter {
  id: string;
  intervention_id: string;
  health_state_name: string;
  utility_score: number;
  baseline_utility?: number;
  duration_years: number;
  population_affected?: number;
  measurement_method?: string;
  created_at: string;
  updated_at: string;
}

export interface UtilityWeightLibrary {
  id: string;
  health_state_name: string;
  utility_score: number;
  description?: string;
  measurement_instrument: string;
  source: string;
}

export const useQALYParameters = (interventionId?: string) => {
  const queryClient = useQueryClient();

  const { data: parameters, isLoading } = useQuery({
    queryKey: ["qaly-parameters", interventionId],
    queryFn: async () => {
      let query = supabase
        .from("cea_qaly_parameters")
        .select("*")
        .order("created_at", { ascending: false });

      if (interventionId) {
        query = query.eq("intervention_id", interventionId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as QALYParameter[];
    },
    enabled: !!interventionId,
  });

  const { data: library } = useQuery({
    queryKey: ["qaly-library"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("qaly_utility_weights_library")
        .select("*")
        .order("health_state_name", { ascending: true });
      if (error) throw error;
      return data as UtilityWeightLibrary[];
    },
  });

  const addParameter = useMutation({
    mutationFn: async (parameter: Omit<QALYParameter, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("cea_qaly_parameters")
        .insert(parameter)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["qaly-parameters"] });
      toast.success("QALY parameter added successfully");
    },
    onError: (error) => {
      toast.error(`Failed to add QALY parameter: ${error.message}`);
    },
  });

  const updateParameter = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<QALYParameter> & { id: string }) => {
      const { data, error } = await supabase
        .from("cea_qaly_parameters")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["qaly-parameters"] });
      toast.success("QALY parameter updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update QALY parameter: ${error.message}`);
    },
  });

  const deleteParameter = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("cea_qaly_parameters")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["qaly-parameters"] });
      toast.success("QALY parameter deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete QALY parameter: ${error.message}`);
    },
  });

  return {
    parameters,
    library,
    isLoading,
    addParameter: addParameter.mutate,
    updateParameter: updateParameter.mutate,
    deleteParameter: deleteParameter.mutate,
  };
};
