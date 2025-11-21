import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WellbeingIndicator } from "@/types/wellbeing";
import { useWellbeingMeasurements } from "@/hooks/useWellbeingMeasurements";
import { useWellbeingIndicators } from "@/hooks/useWellbeingIndicators";
import { Plus, TrendingUp, BarChart3, Sparkles } from "lucide-react";
import { useState } from "react";
import { RecordMeasurementDialog } from "./RecordMeasurementDialog";
import { LongitudinalAnalysis } from "./LongitudinalAnalysis";
import { StatisticalSignificance } from "./StatisticalSignificance";
import { PredictiveAnalytics } from "./PredictiveAnalytics";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format } from "date-fns";

interface CustomIndicatorsTrackerProps {
  projectId: string;
  interventionId?: string;
  indicators: WellbeingIndicator[];
}

export const CustomIndicatorsTracker = ({ projectId, interventionId, indicators }: CustomIndicatorsTrackerProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showRecordDialog, setShowRecordDialog] = useState(false);
  const [selectedIndicator, setSelectedIndicator] = useState<WellbeingIndicator | null>(null);
  const [formData, setFormData] = useState({
    dimension: "",
    indicator_name: "",
    description: "",
    measurement_scale: "0-10",
    target_value: "",
    unit: "score",
  });

  const { createIndicator } = useWellbeingIndicators(projectId, interventionId);

  // Fetch measurements for all indicators
  const indicatorMeasurements: Record<string, any[]> = {};
  indicators.forEach((indicator) => {
    const { measurements } = useWellbeingMeasurements(indicator.id);
    indicatorMeasurements[indicator.id] = measurements || [];
  });

  const hasEnoughDataForAnalytics = (indicatorId: string) => {
    const measurements = indicatorMeasurements[indicatorId];
    return measurements && measurements.length >= 3;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Custom Psychosocial Indicators</h3>
          <p className="text-sm text-muted-foreground">
            Track project-specific well-being metrics
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Indicator
        </Button>
      </div>

      {indicators.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-muted-foreground mb-4">No custom indicators defined yet</p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Indicator
            </Button>
          </CardContent>
        </Card>
      )}

      {indicators.map((indicator) => {
        const measurements = indicatorMeasurements[indicator.id] || [];
        const hasAnalytics = hasEnoughDataForAnalytics(indicator.id);
        const chartData = measurements
          .sort((a, b) => new Date(a.measurement_date).getTime() - new Date(b.measurement_date).getTime())
          .map(m => ({
            date: format(new Date(m.measurement_date), 'MMM dd'),
            value: m.measured_value
          }));

        const latestValue = measurements.length > 0 ? measurements[0].measured_value : null;
        const progress = indicator.target_value && latestValue 
          ? (latestValue / indicator.target_value) * 100 
          : null;

        // Split measurements for baseline vs intervention comparison
        const midpoint = Math.floor(measurements.length / 2);
        const baselineMeasurements = measurements.slice(midpoint);
        const interventionMeasurements = measurements.slice(0, midpoint);

        return (
          <Card key={indicator.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{indicator.indicator_name}</CardTitle>
                  <CardDescription>{indicator.description}</CardDescription>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    setSelectedIndicator(indicator);
                    setShowRecordDialog(true);
                  }}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Record Measurement
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="trends" disabled={!hasAnalytics}>
                    <BarChart3 className="h-4 w-4 mr-1" />
                    Trends
                  </TabsTrigger>
                  <TabsTrigger value="significance" disabled={!hasAnalytics}>
                    <BarChart3 className="h-4 w-4 mr-1" />
                    Testing
                  </TabsTrigger>
                  <TabsTrigger value="predictions" disabled={!hasAnalytics}>
                    <Sparkles className="h-4 w-4 mr-1" />
                    Predictions
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Latest Value</p>
                      <p className="text-2xl font-bold">
                        {latestValue !== null ? `${latestValue} ${indicator.unit}` : 'No data'}
                      </p>
                    </div>
                    {indicator.target_value && (
                      <>
                        <div>
                          <p className="text-sm text-muted-foreground">Target</p>
                          <p className="text-2xl font-bold">
                            {indicator.target_value} {indicator.unit}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Progress</p>
                          <p className="text-2xl font-bold">
                            {progress !== null ? `${progress.toFixed(0)}%` : 'N/A'}
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {chartData.length > 0 && (
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          name={indicator.indicator_name}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}

                  {!hasAnalytics && measurements.length > 0 && (
                    <div className="rounded-lg border border-border bg-muted/50 p-3">
                      <p className="text-xs text-muted-foreground">
                        Record {3 - measurements.length} more measurement{3 - measurements.length > 1 ? 's' : ''} to unlock advanced analytics including trend analysis, statistical testing, and predictive forecasting.
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="trends">
                  <LongitudinalAnalysis 
                    measurements={measurements}
                    indicatorName={indicator.indicator_name}
                  />
                </TabsContent>

                <TabsContent value="significance">
                  <StatisticalSignificance 
                    baselineMeasurements={baselineMeasurements}
                    interventionMeasurements={interventionMeasurements}
                    indicatorName={indicator.indicator_name}
                  />
                </TabsContent>

                <TabsContent value="predictions">
                  <PredictiveAnalytics 
                    measurements={measurements}
                    indicatorName={indicator.indicator_name}
                    targetValue={indicator.target_value || undefined}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        );
      })}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Indicator</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            createIndicator.mutate({
              project_id: projectId,
              intervention_id: interventionId,
              dimension: formData.dimension,
              indicator_name: formData.indicator_name,
              description: formData.description,
              measurement_scale: formData.measurement_scale,
              target_value: formData.target_value ? parseFloat(formData.target_value) : undefined,
              unit: formData.unit,
            });
            setShowAddDialog(false);
            setFormData({
              dimension: "",
              indicator_name: "",
              description: "",
              measurement_scale: "0-10",
              target_value: "",
              unit: "score",
            });
          }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dimension">Dimension</Label>
              <Input
                id="dimension"
                value={formData.dimension}
                onChange={(e) => setFormData({ ...formData, dimension: e.target.value })}
                placeholder="e.g., Social Support"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="indicator_name">Indicator Name</Label>
              <Input
                id="indicator_name"
                value={formData.indicator_name}
                onChange={(e) => setFormData({ ...formData, indicator_name: e.target.value })}
                placeholder="e.g., Community Connectedness Score"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this indicator measures"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="measurement_scale">Scale</Label>
                <Input
                  id="measurement_scale"
                  value={formData.measurement_scale}
                  onChange={(e) => setFormData({ ...formData, measurement_scale: e.target.value })}
                  placeholder="e.g., 0-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="e.g., score"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="target_value">Target Value (Optional)</Label>
              <Input
                id="target_value"
                type="number"
                step="0.1"
                value={formData.target_value}
                onChange={(e) => setFormData({ ...formData, target_value: e.target.value })}
                placeholder="e.g., 7.5"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Indicator</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {selectedIndicator && (
        <RecordMeasurementDialog
          open={showRecordDialog}
          onOpenChange={setShowRecordDialog}
          indicator={selectedIndicator}
        />
      )}
    </div>
  );
};
