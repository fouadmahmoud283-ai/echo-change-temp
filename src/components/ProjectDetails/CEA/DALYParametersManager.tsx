import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Calculator } from "lucide-react";
import { useDALYParameters, DALYParameter } from "@/hooks/useDALYParameters";
import { calculateDALY } from "@/utils/dalyQalyCalculations";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface DALYParametersManagerProps {
  interventionId: string;
}

export function DALYParametersManager({ interventionId }: DALYParametersManagerProps) {
  const { parameters, library, isLoading, addParameter, updateParameter, deleteParameter } = useDALYParameters(interventionId);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<DALYParameter>>({
    condition_name: "",
    disability_weight: 0,
    age_at_onset: 0,
    duration_years: 1,
    age_weighting_enabled: false,
    discount_rate: 0.03,
    life_expectancy: 80,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateParameter({ id: editingId, ...formData });
      setEditingId(null);
    } else {
      addParameter({ ...formData, intervention_id: interventionId } as Omit<DALYParameter, "id" | "created_at" | "updated_at">);
    }
    setFormData({
      condition_name: "",
      disability_weight: 0,
      age_at_onset: 0,
      duration_years: 1,
      age_weighting_enabled: false,
      discount_rate: 0.03,
      life_expectancy: 80,
    });
    setIsAdding(false);
  };

  const handleUseLibraryWeight = (conditionName: string) => {
    const libEntry = library?.find(l => l.condition_name === conditionName);
    if (libEntry) {
      setFormData({
        ...formData,
        condition_name: `${libEntry.condition_name}${libEntry.severity_level ? ` (${libEntry.severity_level})` : ''}`,
        disability_weight: libEntry.disability_weight,
      });
    }
  };

  if (isLoading) {
    return <div>Loading DALY parameters...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">DALY Parameters</h3>
          <p className="text-sm text-muted-foreground">
            Disability-Adjusted Life Years calculation parameters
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
            <CardTitle>{editingId ? "Edit" : "Add"} DALY Parameter</CardTitle>
            <CardDescription>
              Configure disability weights and duration for health conditions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Condition Name</Label>
                  <Input
                    value={formData.condition_name}
                    onChange={(e) => setFormData({ ...formData, condition_name: e.target.value })}
                    placeholder="e.g., Depression (Moderate)"
                    required
                  />
                  {library && library.length > 0 && (
                    <Select onValueChange={handleUseLibraryWeight}>
                      <SelectTrigger>
                        <SelectValue placeholder="Or select from library" />
                      </SelectTrigger>
                      <SelectContent>
                        {library.map((item) => (
                          <SelectItem key={item.id} value={item.condition_name}>
                            {item.condition_name}
                            {item.severity_level && ` (${item.severity_level})`}
                            {" - "}{item.disability_weight}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Disability Weight (0-1)</Label>
                  <Input
                    type="number"
                    step="0.001"
                    min="0"
                    max="1"
                    value={formData.disability_weight}
                    onChange={(e) => setFormData({ ...formData, disability_weight: parseFloat(e.target.value) })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    0 = perfect health, 1 = death
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Age at Onset</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.age_at_onset}
                    onChange={(e) => setFormData({ ...formData, age_at_onset: parseFloat(e.target.value) })}
                    required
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
                  <Label>Incidence Rate (optional)</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    min="0"
                    value={formData.incidence_rate || ""}
                    onChange={(e) => setFormData({ ...formData, incidence_rate: e.target.value ? parseFloat(e.target.value) : undefined })}
                    placeholder="Per 1,000 population"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Mortality Rate (optional)</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    min="0"
                    value={formData.mortality_rate || ""}
                    onChange={(e) => setFormData({ ...formData, mortality_rate: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Discount Rate</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={formData.discount_rate}
                    onChange={(e) => setFormData({ ...formData, discount_rate: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Life Expectancy</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.life_expectancy}
                    onChange={(e) => setFormData({ ...formData, life_expectancy: parseFloat(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.age_weighting_enabled}
                  onCheckedChange={(checked) => setFormData({ ...formData, age_weighting_enabled: checked })}
                />
                <Label>Enable Age Weighting (GBD methodology)</Label>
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
                      condition_name: "",
                      disability_weight: 0,
                      age_at_onset: 0,
                      duration_years: 1,
                      age_weighting_enabled: false,
                      discount_rate: 0.03,
                      life_expectancy: 80,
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
          const calculation = calculateDALY(param);
          return (
            <Card key={param.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base">{param.condition_name}</CardTitle>
                    <CardDescription className="flex gap-2 mt-2">
                      <Badge variant="outline">DW: {param.disability_weight}</Badge>
                      <Badge variant="outline">Duration: {param.duration_years}y</Badge>
                      {param.age_weighting_enabled && <Badge>Age Weighted</Badge>}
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
                    <p className="text-sm text-muted-foreground">YLD</p>
                    <p className="text-lg font-semibold">{calculation.yld.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">YLL</p>
                    <p className="text-lg font-semibold">{calculation.yll.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total DALY</p>
                    <p className="text-lg font-semibold">{calculation.totalDALY.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">DALY per 1,000</p>
                    <p className="text-lg font-semibold">{calculation.dalyPer1000.toFixed(2)}</p>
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
            <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No DALY parameters added yet</p>
            <p className="text-sm">Click "Add Parameter" to get started</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
