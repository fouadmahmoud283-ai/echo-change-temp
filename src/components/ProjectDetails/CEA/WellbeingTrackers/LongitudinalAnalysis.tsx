import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WellbeingMeasurement } from "@/types/wellbeing";
import { calculateTrend, calculateMovingAverage, TrendAnalysis } from "@/utils/wellbeingAnalytics";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Minus, Activity } from "lucide-react";
import { format } from "date-fns";

interface LongitudinalAnalysisProps {
  measurements: WellbeingMeasurement[];
  indicatorName: string;
}

export const LongitudinalAnalysis = ({ measurements, indicatorName }: LongitudinalAnalysisProps) => {
  if (!measurements || measurements.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Longitudinal Analysis</CardTitle>
          <CardDescription>Insufficient data for trend analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            At least 2 measurements are required for trend analysis.
          </p>
        </CardContent>
      </Card>
    );
  }

  const sortedData = [...measurements]
    .sort((a, b) => new Date(a.measurement_date).getTime() - new Date(b.measurement_date).getTime())
    .map(m => ({
      date: m.measurement_date,
      value: m.measured_value
    }));

  const trend: TrendAnalysis = calculateTrend(sortedData);
  const smoothedData = calculateMovingAverage(sortedData, 3);

  const chartData = sortedData.map((point, index) => ({
    date: format(new Date(point.date), 'MMM dd'),
    actual: point.value,
    smoothed: smoothedData[index]?.value || point.value,
    predicted: index >= sortedData.length - 1 ? null : null
  }));

  // Add predictions
  const lastDate = new Date(sortedData[sortedData.length - 1].date);
  trend.prediction.forEach((pred, i) => {
    const futureDate = new Date(lastDate);
    futureDate.setMonth(futureDate.getMonth() + i + 1);
    chartData.push({
      date: format(futureDate, 'MMM dd'),
      actual: null as any,
      smoothed: null as any,
      predicted: pred
    });
  });

  const getTrendIcon = () => {
    if (trend.direction === 'increasing') return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend.direction === 'decreasing') return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const getTrendColor = () => {
    if (trend.direction === 'increasing') return 'text-green-600';
    if (trend.direction === 'decreasing') return 'text-red-600';
    return 'text-muted-foreground';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Longitudinal Trend Analysis
            </CardTitle>
            <CardDescription>{indicatorName}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {getTrendIcon()}
            <span className={`text-sm font-medium ${getTrendColor()}`}>
              {trend.changePercentage > 0 ? '+' : ''}{trend.changePercentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Trend Direction</p>
            <p className={`text-sm font-medium capitalize ${getTrendColor()}`}>
              {trend.direction}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Model Fit (R²)</p>
            <p className="text-sm font-medium">
              {(trend.rSquared * 100).toFixed(1)}%
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Data Points</p>
            <p className="text-sm font-medium">{measurements.length}</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              className="text-xs"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis 
              className="text-xs"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="actual" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Actual"
              dot={{ fill: 'hsl(var(--primary))' }}
            />
            <Line 
              type="monotone" 
              dataKey="smoothed" 
              stroke="hsl(var(--chart-2))" 
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Smoothed"
            />
            <Line 
              type="monotone" 
              dataKey="predicted" 
              stroke="hsl(var(--chart-3))" 
              strokeWidth={2}
              strokeDasharray="3 3"
              name="Predicted"
            />
          </LineChart>
        </ResponsiveContainer>

        <div className="rounded-lg border border-border bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground mb-1">Interpretation</p>
          <p className="text-sm">
            {trend.direction === 'increasing' && `Positive trend detected with ${trend.changePercentage.toFixed(1)}% improvement. `}
            {trend.direction === 'decreasing' && `Declining trend detected with ${Math.abs(trend.changePercentage).toFixed(1)}% decrease. `}
            {trend.direction === 'stable' && 'Measurements remain relatively stable over time. '}
            Model explains {(trend.rSquared * 100).toFixed(1)}% of variance.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
