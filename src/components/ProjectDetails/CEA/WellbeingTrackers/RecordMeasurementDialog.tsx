import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WellbeingIndicator } from "@/types/wellbeing";
import { useWellbeingMeasurements } from "@/hooks/useWellbeingMeasurements";
import { useState } from "react";
import { format } from "date-fns";

interface RecordMeasurementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  indicator: WellbeingIndicator;
}

export const RecordMeasurementDialog = ({
  open,
  onOpenChange,
  indicator,
}: RecordMeasurementDialogProps) => {
  const [measuredValue, setMeasuredValue] = useState("");
  const [notes, setNotes] = useState("");
  const [measurementDate, setMeasurementDate] = useState(format(new Date(), "yyyy-MM-dd"));
  
  const { createMeasurement } = useWellbeingMeasurements(indicator.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createMeasurement.mutate({
      indicator_id: indicator.id,
      measured_value: parseFloat(measuredValue),
      measurement_date: new Date(measurementDate).toISOString(),
      notes: notes || undefined,
    });

    setMeasuredValue("");
    setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record Measurement</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {indicator.dimension} - {indicator.indicator_name}
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="measured_value">
              Measured Value ({indicator.measurement_scale})
            </Label>
            <Input
              id="measured_value"
              type="number"
              step="0.1"
              value={measuredValue}
              onChange={(e) => setMeasuredValue(e.target.value)}
              placeholder={`Enter value (${indicator.measurement_scale})`}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="measurement_date">Measurement Date</Label>
            <Input
              id="measurement_date"
              type="date"
              value={measurementDate}
              onChange={(e) => setMeasurementDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any relevant observations or context"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Record Measurement</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
