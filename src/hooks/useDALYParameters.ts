import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface DALYParameter {
  id: string;
  intervention_id: string;
  condition_name: string;
  disability_weight: number;
  age_at_onset: number;
  duration_years: number;
  incidence_rate?: number;
  mortality_rate?: number;
  age_weighting_enabled: boolean;
  discount_rate: number;
  life_expectancy: number;
  created_at: string;
  updated_at: string;
}

export interface DisabilityWeightLibrary {
  id: string;
  condition_category: string;
  condition_name: string;
  severity_level?: string;
  disability_weight: number;
  description?: string;
  source: string;
}

export const useDALYParameters = (interventionId?: string) => {
  const queryClient = useQueryClient();

  const { data: parameters, isLoading } = useQuery({
    queryKey: ["daly-parameters", interventionId],
    queryFn: async () => {
      let query = supabase
        .from("cea_daly_parameters")
        .select("*")
        .order("created_at", { ascending: false });

      if (interventionId) {
        query = query.eq("intervention_id", interventionId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as DALYParameter[];
    },
    enabled: !!interventionId,
  });

  const { data: library } = useQuery({
    queryKey: ["daly-library"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daly_disability_weights_library")
        .select("*")
        .order("condition_category", { ascending: true });
      if (error) throw error;
      return data as DisabilityWeightLibrary[];
    },
  });

  const addParameter = useMutation({
    mutationFn: async (parameter: Omit<DALYParameter, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("cea_daly_parameters")
        .insert(parameter)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daly-parameters"] });
      toast.success("DALY parameter added successfully");
    },
    onError: (error) => {
      toast.error(`Failed to add DALY parameter: ${error.message}`);
    },
  });

  const updateParameter = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<DALYParameter> & { id: string }) => {
      const { data, error } = await supabase
        .from("cea_daly_parameters")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daly-parameters"] });
      toast.success("DALY parameter updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update DALY parameter: ${error.message}`);
    },
  });

  const deleteParameter = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("cea_daly_parameters")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daly-parameters"] });
      toast.success("DALY parameter deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete DALY parameter: ${error.message}`);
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
