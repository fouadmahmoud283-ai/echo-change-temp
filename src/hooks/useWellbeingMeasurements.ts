import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { WellbeingMeasurement } from "@/types/wellbeing";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export const useWellbeingMeasurements = (indicatorId?: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: measurements, isLoading } = useQuery({
    queryKey: ["wellbeing-measurements", indicatorId],
    queryFn: async () => {
      let query = supabase
        .from("wellbeing_measurements")
        .select("*");

      if (indicatorId) {
        query = query.eq("indicator_id", indicatorId);
      }

      const { data, error } = await query.order("measurement_date", { ascending: false });

      if (error) throw error;
      return data as WellbeingMeasurement[];
    },
    enabled: !!indicatorId,
  });

  const createMeasurement = useMutation({
    mutationFn: async (measurement: Omit<WellbeingMeasurement, "id" | "created_at">) => {
      const { data, error } = await supabase
        .from("wellbeing_measurements")
        .insert({
          ...measurement,
          measured_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-measurements"] });
      toast.success("Measurement recorded successfully");
    },
    onError: (error) => {
      toast.error("Failed to record measurement");
      console.error(error);
    },
  });

  const updateMeasurement = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<WellbeingMeasurement> & { id: string }) => {
      const { data, error } = await supabase
        .from("wellbeing_measurements")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-measurements"] });
      toast.success("Measurement updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update measurement");
      console.error(error);
    },
  });

  const deleteMeasurement = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("wellbeing_measurements")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-measurements"] });
      toast.success("Measurement deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete measurement");
      console.error(error);
    },
  });

  return {
    measurements,
    isLoading,
    createMeasurement,
    updateMeasurement,
    deleteMeasurement,
  };
};
