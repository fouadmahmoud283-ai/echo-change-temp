import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DALYParametersManager } from "./DALYParametersManager";
import { QALYParametersManager } from "./QALYParametersManager";
import { WellbeingDashboard } from "./WellbeingDashboard";
import { Calculator, Activity, Heart, Sparkles } from "lucide-react";

interface InterventionDetailsTabsProps {
  interventionId: string;
  projectId: string;
}

export function InterventionDetailsTabs({ interventionId, projectId }: InterventionDetailsTabsProps) {
  return (
    <Tabs defaultValue="daly" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="daly" className="flex items-center gap-2">
          <Activity className="w-4 h-4" />
          <span className="hidden sm:inline">DALY</span>
        </TabsTrigger>
        <TabsTrigger value="qaly" className="flex items-center gap-2">
          <Heart className="w-4 h-4" />
          <span className="hidden sm:inline">QALY</span>
        </TabsTrigger>
        <TabsTrigger value="wellbeing" className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">Well-being</span>
        </TabsTrigger>
        <TabsTrigger value="analysis" className="flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          <span className="hidden sm:inline">Summary</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="daly" className="mt-4">
        <DALYParametersManager interventionId={interventionId} />
      </TabsContent>

      <TabsContent value="qaly" className="mt-4">
        <QALYParametersManager interventionId={interventionId} />
      </TabsContent>

      <TabsContent value="wellbeing" className="mt-4">
        <WellbeingDashboard projectId={projectId} interventionId={interventionId} />
      </TabsContent>

      <TabsContent value="analysis" className="mt-4">
        <div className="text-center py-8 text-muted-foreground">
          <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Configure DALY, QALY and Well-being parameters to see comprehensive health impact analysis</p>
          <p className="text-sm mt-2">Use the CEA Dashboard to run comparative cost-effectiveness analysis</p>
        </div>
      </TabsContent>
    </Tabs>
  );
}
