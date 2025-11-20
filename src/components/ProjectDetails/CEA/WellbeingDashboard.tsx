import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWellbeingFrameworks } from "@/hooks/useWellbeingFrameworks";
import { useWellbeingIndicators } from "@/hooks/useWellbeingIndicators";
import { Loader2 } from "lucide-react";
import { OECDBetterLifeTracker } from "./WellbeingTrackers/OECDBetterLifeTracker";
import { WHO5Tracker } from "./WellbeingTrackers/WHO5Tracker";
import { CustomIndicatorsTracker } from "./WellbeingTrackers/CustomIndicatorsTracker";

interface WellbeingDashboardProps {
  projectId: string;
  interventionId?: string;
}

export const WellbeingDashboard = ({ projectId, interventionId }: WellbeingDashboardProps) => {
  const { frameworks, isLoading: frameworksLoading } = useWellbeingFrameworks();
  const { indicators, isLoading: indicatorsLoading } = useWellbeingIndicators(projectId, interventionId);

  if (frameworksLoading || indicatorsLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const oecdFramework = frameworks?.find(f => f.framework_type === 'oecd_better_life');
  const who5Framework = frameworks?.find(f => f.framework_type === 'who5');

  const oecdIndicators = indicators?.filter(i => i.framework_id === oecdFramework?.id);
  const who5Indicators = indicators?.filter(i => i.framework_id === who5Framework?.id);
  const customIndicators = indicators?.filter(i => !i.framework_id);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Well-being Framework Dashboard</CardTitle>
          <CardDescription>
            Track and visualize well-being metrics across standardized frameworks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="oecd" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="oecd">OECD Better Life</TabsTrigger>
              <TabsTrigger value="who5">WHO-5 Index</TabsTrigger>
              <TabsTrigger value="custom">Custom Indicators</TabsTrigger>
            </TabsList>

            <TabsContent value="oecd" className="space-y-4">
              <OECDBetterLifeTracker
                projectId={projectId}
                interventionId={interventionId}
                framework={oecdFramework}
                indicators={oecdIndicators || []}
              />
            </TabsContent>

            <TabsContent value="who5" className="space-y-4">
              <WHO5Tracker
                projectId={projectId}
                interventionId={interventionId}
                framework={who5Framework}
                indicators={who5Indicators || []}
              />
            </TabsContent>

            <TabsContent value="custom" className="space-y-4">
              <CustomIndicatorsTracker
                projectId={projectId}
                interventionId={interventionId}
                indicators={customIndicators || []}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
