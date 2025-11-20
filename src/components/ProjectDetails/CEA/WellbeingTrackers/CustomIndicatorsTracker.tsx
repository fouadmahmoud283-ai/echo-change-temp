import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { WellbeingIndicator } from "@/types/wellbeing";
import { useState } from "react";
import { useWellbeingIndicators } from "@/hooks/useWellbeingIndicators";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface CustomIndicatorsTrackerProps {
  projectId: string;
  interventionId?: string;
  indicators: WellbeingIndicator[];
}

export const CustomIndicatorsTracker = ({
  projectId,
  interventionId,
  indicators,
}: CustomIndicatorsTrackerProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [formData, setFormData] = useState({
    dimension: "",
    indicator_name: "",
    description: "",
    measurement_scale: "0-10",
    target_value: "",
    unit: "score",
  });

  const { createIndicator, deleteIndicator } = useWellbeingIndicators(projectId, interventionId);

  const handleSubmit = (e: React.FormEvent) => {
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
  };

  // Prepare chart data (sample - in real implementation, would use measurements)
  const chartData = indicators.map((indicator) => ({
    name: indicator.indicator_name.substring(0, 15),
    current: indicator.target_value || 0,
    target: 10,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Custom Psychosocial Indicators</h3>
          <p className="text-sm text-muted-foreground">
            Define and track project-specific well-being metrics
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Indicator
        </Button>
      </div>

      {indicators.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Custom Indicators Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="current" stroke="hsl(var(--primary))" name="Current" />
                <Line type="monotone" dataKey="target" stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" name="Target" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {indicators.map((indicator) => (
          <Card key={indicator.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-sm font-medium">{indicator.dimension}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">{indicator.indicator_name}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => deleteIndicator.mutate(indicator.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Current Value</span>
                  <span className="text-lg font-bold">
                    {indicator.target_value || "N/A"} {indicator.unit}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Scale: {indicator.measurement_scale}
                </div>
                {indicator.description && (
                  <p className="text-xs text-muted-foreground border-t pt-2 mt-2">
                    {indicator.description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {indicators.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-muted-foreground mb-4">No custom indicators defined yet</p>
            <Button onClick={() => setShowAddDialog(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Indicator
            </Button>
          </CardContent>
        </Card>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Indicator</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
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
    </div>
  );
};
