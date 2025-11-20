import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { WellbeingFramework } from "@/types/wellbeing";
import { toast } from "sonner";

export const useWellbeingFrameworks = () => {
  const queryClient = useQueryClient();

  const { data: frameworks, isLoading } = useQuery({
    queryKey: ["wellbeing-frameworks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wellbeing_frameworks")
        .select("*")
        .order("name");

      if (error) throw error;
      return data.map(item => ({
        ...item,
        dimensions: item.dimensions as unknown as WellbeingFramework['dimensions']
      })) as WellbeingFramework[];
    },
  });

  const createFramework = useMutation({
    mutationFn: async (framework: Omit<WellbeingFramework, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("wellbeing_frameworks")
        .insert({
          name: framework.name,
          description: framework.description,
          framework_type: framework.framework_type,
          dimensions: framework.dimensions as any
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellbeing-frameworks"] });
      toast.success("Framework created successfully");
    },
    onError: (error) => {
      toast.error("Failed to create framework");
      console.error(error);
    },
  });

  return {
    frameworks,
    isLoading,
    createFramework,
  };
};
