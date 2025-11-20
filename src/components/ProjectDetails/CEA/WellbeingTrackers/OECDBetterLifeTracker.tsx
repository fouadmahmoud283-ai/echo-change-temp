import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { WellbeingFramework, WellbeingIndicator } from "@/types/wellbeing";
import { useWellbeingIndicators } from "@/hooks/useWellbeingIndicators";
import { useWellbeingMeasurements } from "@/hooks/useWellbeingMeasurements";
import { useState } from "react";
import { AddIndicatorDialog } from "./AddIndicatorDialog";
import { RecordMeasurementDialog } from "./RecordMeasurementDialog";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface OECDBetterLifeTrackerProps {
  projectId: string;
  interventionId?: string;
  framework?: WellbeingFramework;
  indicators: WellbeingIndicator[];
}

export const OECDBetterLifeTracker = ({
  projectId,
  interventionId,
  framework,
  indicators,
}: OECDBetterLifeTrackerProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedIndicator, setSelectedIndicator] = useState<WellbeingIndicator | null>(null);
  const { createIndicator } = useWellbeingIndicators(projectId, interventionId);

  // Prepare radar chart data
  const radarData = framework?.dimensions.map((dimension) => {
    const indicator = indicators.find((i) => i.dimension === dimension.name);
    return {
      dimension: dimension.name,
      score: indicator?.target_value || 0,
      fullMark: 10,
    };
  }) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">OECD Better Life Index</h3>
          <p className="text-sm text-muted-foreground">
            Track well-being across 11 life dimensions
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Dimension
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall Well-being Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="dimension" />
              <PolarRadiusAxis angle={90} domain={[0, 10]} />
              <Radar
                name="Current Score"
                dataKey="score"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.5}
              />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {indicators.map((indicator) => (
          <Card key={indicator.id} className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelectedIndicator(indicator)}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">{indicator.dimension}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">
                  {indicator.target_value?.toFixed(1) || "N/A"}
                </div>
                {indicator.target_value && indicator.target_value >= 7 ? (
                  <TrendingUp className="h-5 w-5 text-green-500" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-orange-500" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {indicator.indicator_name}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {showAddDialog && framework && (
        <AddIndicatorDialog
          open={showAddDialog}
          onOpenChange={setShowAddDialog}
          projectId={projectId}
          interventionId={interventionId}
          framework={framework}
          onAdd={(indicator) => {
            createIndicator.mutate(indicator);
            setShowAddDialog(false);
          }}
        />
      )}

      {selectedIndicator && (
        <RecordMeasurementDialog
          open={!!selectedIndicator}
          onOpenChange={() => setSelectedIndicator(null)}
          indicator={selectedIndicator}
        />
      )}
    </div>
  );
};
