import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Heart } from "lucide-react";
import { useQALYParameters, QALYParameter } from "@/hooks/useQALYParameters";
import { calculateQALY } from "@/utils/dalyQalyCalculations";
import { Badge } from "@/components/ui/badge";

interface QALYParametersManagerProps {
  interventionId: string;
}

export function QALYParametersManager({ interventionId }: QALYParametersManagerProps) {
  const { parameters, library, isLoading, addParameter, updateParameter, deleteParameter } = useQALYParameters(interventionId);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<QALYParameter>>({
    health_state_name: "",
    utility_score: 0,
    baseline_utility: 0,
    duration_years: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateParameter({ id: editingId, ...formData });
      setEditingId(null);
    } else {
      addParameter({ ...formData, intervention_id: interventionId } as Omit<QALYParameter, "id" | "created_at" | "updated_at">);
    }
    setFormData({
      health_state_name: "",
      utility_score: 0,
      baseline_utility: 0,
      duration_years: 1,
    });
    setIsAdding(false);
  };

  const handleUseLibraryUtility = (healthStateName: string) => {
    const libEntry = library?.find(l => l.health_state_name === healthStateName);
    if (libEntry) {
      setFormData({
        ...formData,
        health_state_name: libEntry.health_state_name,
        utility_score: libEntry.utility_score,
        measurement_method: libEntry.measurement_instrument,
      });
    }
  };

  if (isLoading) {
    return <div>Loading QALY parameters...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">QALY Parameters</h3>
          <p className="text-sm text-muted-foreground">
            Quality-Adjusted Life Years calculation parameters
          </p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Parameter
        </Button>
      </div>

      {(isAdding || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? "Edit" : "Add"} QALY Parameter</CardTitle>
            <CardDescription>
              Configure utility scores and duration for health states
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Health State Name</Label>
                  <Input
                    value={formData.health_state_name}
                    onChange={(e) => setFormData({ ...formData, health_state_name: e.target.value })}
                    placeholder="e.g., Chronic Pain"
                    required
                  />
                  {library && library.length > 0 && (
                    <Select onValueChange={handleUseLibraryUtility}>
                      <SelectTrigger>
                        <SelectValue placeholder="Or select from library" />
                      </SelectTrigger>
                      <SelectContent>
                        {library.map((item) => (
                          <SelectItem key={item.id} value={item.health_state_name}>
                            {item.health_state_name} - {item.utility_score}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Utility Score (0-1)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={formData.utility_score}
                    onChange={(e) => setFormData({ ...formData, utility_score: parseFloat(e.target.value) })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    0 = death, 1 = perfect health
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Baseline Utility (optional)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={formData.baseline_utility || ""}
                    onChange={(e) => setFormData({ ...formData, baseline_utility: e.target.value ? parseFloat(e.target.value) : undefined })}
                    placeholder="Pre-intervention utility"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Duration (years)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.duration_years}
                    onChange={(e) => setFormData({ ...formData, duration_years: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Population Affected (optional)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.population_affected || ""}
                    onChange={(e) => setFormData({ ...formData, population_affected: e.target.value ? parseInt(e.target.value) : undefined })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Measurement Method (optional)</Label>
                  <Input
                    value={formData.measurement_method || ""}
                    onChange={(e) => setFormData({ ...formData, measurement_method: e.target.value })}
                    placeholder="e.g., EQ-5D-5L"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit">
                  {editingId ? "Update" : "Add"} Parameter
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingId(null);
                    setFormData({
                      health_state_name: "",
                      utility_score: 0,
                      baseline_utility: 0,
                      duration_years: 1,
                    });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {parameters?.map((param) => {
          const calculation = calculateQALY(param);
          return (
            <Card key={param.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base">{param.health_state_name}</CardTitle>
                    <CardDescription className="flex gap-2 mt-2">
                      <Badge variant="outline">Utility: {param.utility_score}</Badge>
                      <Badge variant="outline">Duration: {param.duration_years}y</Badge>
                      {param.measurement_method && (
                        <Badge variant="secondary">{param.measurement_method}</Badge>
                      )}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setFormData(param);
                        setEditingId(param.id);
                        setIsAdding(false);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteParameter(param.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Baseline QALY</p>
                    <p className="text-lg font-semibold">{calculation.baselineQALY.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Intervention QALY</p>
                    <p className="text-lg font-semibold">{calculation.interventionQALY.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">QALY Gained</p>
                    <p className="text-lg font-semibold text-green-600">{calculation.qalyGained.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Per Person</p>
                    <p className="text-lg font-semibold">{calculation.qalyPerPerson.toFixed(3)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {parameters && parameters.length === 0 && !isAdding && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No QALY parameters added yet</p>
            <p className="text-sm">Click "Add Parameter" to get started</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
