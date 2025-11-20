import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { WellbeingFramework, WellbeingIndicator, WHO5Assessment } from "@/types/wellbeing";
import { useState } from "react";
import { AddIndicatorDialog } from "./AddIndicatorDialog";
import { useWellbeingIndicators } from "@/hooks/useWellbeingIndicators";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface WHO5TrackerProps {
  projectId: string;
  interventionId?: string;
  framework?: WellbeingFramework;
  indicators: WellbeingIndicator[];
}

export const WHO5Tracker = ({
  projectId,
  interventionId,
  framework,
  indicators,
}: WHO5TrackerProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { createIndicator } = useWellbeingIndicators(projectId, interventionId);

  // Calculate WHO-5 total score (max 25, each item 0-5)
  const totalScore = indicators.reduce((sum, ind) => sum + (ind.target_value || 0), 0);
  const percentage = (totalScore / 25) * 100;

  // Prepare bar chart data
  const chartData = framework?.dimensions.map((dimension) => {
    const indicator = indicators.find((i) => i.dimension === dimension.name);
    return {
      name: dimension.name.substring(0, 20) + "...",
      score: indicator?.target_value || 0,
    };
  }) || [];

  const getWHO5Interpretation = (percentage: number): { level: string; color: string; message: string } => {
    if (percentage >= 80) {
      return { level: "Excellent", color: "text-green-600", message: "High level of psychological well-being" };
    } else if (percentage >= 60) {
      return { level: "Good", color: "text-blue-600", message: "Good psychological well-being" };
    } else if (percentage >= 40) {
      return { level: "Moderate", color: "text-yellow-600", message: "Moderate well-being, some concerns" };
    } else if (percentage >= 20) {
      return { level: "Low", color: "text-orange-600", message: "Low well-being, support recommended" };
    } else {
      return { level: "Very Low", color: "text-red-600", message: "Very low well-being, immediate support needed" };
    }
  };

  const interpretation = getWHO5Interpretation(percentage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">WHO-5 Well-being Index</h3>
          <p className="text-sm text-muted-foreground">
            Measure psychological well-being over the past 2 weeks
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Assessment
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall Well-being Score</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Total Score</span>
              <span className="text-2xl font-bold">{totalScore}/25</span>
            </div>
            <Progress value={percentage} className="h-3" />
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${interpretation.color}`}>
                {interpretation.level}
              </span>
              <span className="text-xs text-muted-foreground">{percentage.toFixed(1)}%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">{interpretation.message}</p>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis domain={[0, 5]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="score" fill="hsl(var(--primary))" name="Score (0-5)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {indicators.map((indicator) => (
          <Card key={indicator.id}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">{indicator.dimension}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Progress value={(indicator.target_value || 0) * 20} className="h-2" />
                </div>
                <div className="ml-4 text-lg font-bold">
                  {indicator.target_value?.toFixed(0) || "0"}/5
                </div>
              </div>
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
    </div>
  );
};
