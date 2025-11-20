import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { WellbeingFramework, WellbeingIndicator } from "@/types/wellbeing";
import { useState } from "react";

interface AddIndicatorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  interventionId?: string;
  framework: WellbeingFramework;
  onAdd: (indicator: Omit<WellbeingIndicator, "id" | "created_at" | "updated_at">) => void;
}

export const AddIndicatorDialog = ({
  open,
  onOpenChange,
  projectId,
  interventionId,
  framework,
  onAdd,
}: AddIndicatorDialogProps) => {
  const [selectedDimension, setSelectedDimension] = useState("");
  const [indicatorName, setIndicatorName] = useState("");
  const [targetValue, setTargetValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const maxScale = framework.framework_type === 'who5' ? 5 : 10;
    
    onAdd({
      project_id: projectId,
      intervention_id: interventionId,
      framework_id: framework.id,
      dimension: selectedDimension,
      indicator_name: indicatorName,
      measurement_scale: `0-${maxScale}`,
      target_value: targetValue ? parseFloat(targetValue) : undefined,
      unit: "score",
    });

    setSelectedDimension("");
    setIndicatorName("");
    setTargetValue("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add {framework.name} Indicator</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dimension">Dimension</Label>
            <Select value={selectedDimension} onValueChange={setSelectedDimension} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a dimension" />
              </SelectTrigger>
              <SelectContent>
                {framework.dimensions.map((dim) => (
                  <SelectItem key={dim.name} value={dim.name}>
                    {dim.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="indicator_name">Indicator Name</Label>
            <Input
              id="indicator_name"
              value={indicatorName}
              onChange={(e) => setIndicatorName(e.target.value)}
              placeholder="e.g., Housing Quality Score"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="target_value">Current/Target Value</Label>
            <Input
              id="target_value"
              type="number"
              step="0.1"
              min="0"
              max={framework.framework_type === 'who5' ? "5" : "10"}
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              placeholder={framework.framework_type === 'who5' ? "0-5" : "0-10"}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Indicator</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
