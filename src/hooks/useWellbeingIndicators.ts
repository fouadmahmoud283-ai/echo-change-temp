import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { WellbeingIndicator } from "@/types/wellbeing";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export const useWellbeingIndicators = (projectId?: string, interventionId?: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: indicators, isLoading } = useQuery({
    queryKey: ["wellbeing-indicators", projectId, interventionId],
    queryFn: async () => {
      let query = supabase
        .from("wellbeing_indicators")
        .select("*");

      if (projectId) {
        query = query.eq("project_id", projectId);
      }
      if (interventionId) {
        query = query.eq("intervention_id", interventionId);
      }

      const { data, error } = await query.order("dimension");

      if (error) throw error;
      return data as WellbeingIndicator[];
    },
    enabled: !!projectId,
  });

  const createIndicator = useMutation({
    mutationFn: async (indicator: Omit<WellbeingIndicator, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("wellbeing_indicators")
        .insert({
          ...indicator,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-indicators"] });
      toast.success("Indicator created successfully");
    },
    onError: (error) => {
      toast.error("Failed to create indicator");
      console.error(error);
    },
  });

  const updateIndicator = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<WellbeingIndicator> & { id: string }) => {
      const { data, error } = await supabase
        .from("wellbeing_indicators")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-indicators"] });
      toast.success("Indicator updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update indicator");
      console.error(error);
    },
  });

  const deleteIndicator = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("wellbeing_indicators")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-indicators"] });
      toast.success("Indicator deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete indicator");
      console.error(error);
    },
  });

  return {
    indicators,
    isLoading,
    createIndicator,
    updateIndicator,
    deleteIndicator,
  };
};
