import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WellbeingMeasurement } from "@/types/wellbeing";
import { calculateTrend } from "@/utils/wellbeingAnalytics";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Sparkles, Target, TrendingUp, Calendar } from "lucide-react";
import { format, addMonths } from "date-fns";

interface PredictiveAnalyticsProps {
  measurements: WellbeingMeasurement[];
  indicatorName: string;
  targetValue?: number;
}

export const PredictiveAnalytics = ({ 
  measurements, 
  indicatorName,
  targetValue 
}: PredictiveAnalyticsProps) => {
  if (!measurements || measurements.length < 3) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Predictive Analytics</CardTitle>
          <CardDescription>Insufficient data for predictions</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            At least 3 measurements are required for predictive modeling.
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

  const trend = calculateTrend(sortedData);
  const lastDate = new Date(sortedData[sortedData.length - 1].date);
  const lastValue = sortedData[sortedData.length - 1].value;

  // Create forecast data
  const forecastData = [
    ...sortedData.map((d, i) => ({
      date: format(new Date(d.date), 'MMM yyyy'),
      actual: d.value,
      predicted: null as number | null,
      lowerBound: null as number | null,
      upperBound: null as number | null
    }))
  ];

  // Add predictions with confidence intervals
  const confidenceInterval = Math.sqrt(1 - trend.rSquared) * 0.2;
  trend.prediction.forEach((pred, i) => {
    const futureDate = addMonths(lastDate, i + 1);
    forecastData.push({
      date: format(futureDate, 'MMM yyyy'),
      actual: null as number | null,
      predicted: pred,
      lowerBound: pred * (1 - confidenceInterval),
      upperBound: pred * (1 + confidenceInterval)
    });
  });

  const targetAchievable = targetValue 
    ? trend.prediction.some(p => p >= targetValue)
    : false;

  const monthsToTarget = targetValue && trend.slope > 0
    ? Math.ceil((targetValue - lastValue) / trend.slope)
    : null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Predictive Analytics & Forecasting
            </CardTitle>
            <CardDescription>{indicatorName}</CardDescription>
          </div>
          {targetValue && (
            <Badge variant={targetAchievable ? "default" : "secondary"} className="gap-1">
              <Target className="h-3 w-3" />
              {targetAchievable ? 'Target Achievable' : 'Target At Risk'}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={forecastData}>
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
            {targetValue && (
              <ReferenceLine 
                y={targetValue} 
                stroke="hsl(var(--chart-4))" 
                strokeDasharray="5 5"
                label={{ value: 'Target', fill: 'hsl(var(--muted-foreground))' }}
              />
            )}
            <Area
              type="monotone"
              dataKey="upperBound"
              stroke="none"
              fill="hsl(var(--chart-3))"
              fillOpacity={0.1}
            />
            <Area
              type="monotone"
              dataKey="lowerBound"
              stroke="none"
              fill="hsl(var(--chart-3))"
              fillOpacity={0.1}
            />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="predicted"
              stroke="hsl(var(--chart-3))"
              fill="hsl(var(--chart-3))"
              fillOpacity={0.2}
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          </AreaChart>
        </ResponsiveContainer>

        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-lg border border-border p-3 space-y-1">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              3-Month Forecast
            </div>
            <p className="text-lg font-bold">{trend.prediction[2]?.toFixed(2) || 'N/A'}</p>
          </div>
          <div className="rounded-lg border border-border p-3 space-y-1">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              Trend Strength
            </div>
            <p className="text-lg font-bold">{(trend.rSquared * 100).toFixed(0)}%</p>
          </div>
          <div className="rounded-lg border border-border p-3 space-y-1">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Target className="h-3 w-3" />
              {targetValue ? 'To Target' : 'Growth Rate'}
            </div>
            <p className="text-lg font-bold">
              {targetValue && monthsToTarget !== null 
                ? `${monthsToTarget}mo` 
                : `${trend.slope.toFixed(2)}/mo`
              }
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/50 p-3 space-y-2">
          <p className="text-xs font-medium">Model Insights</p>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>• Based on current trajectory, the {indicatorName.toLowerCase()} is expected to {trend.direction === 'increasing' ? 'continue improving' : trend.direction === 'decreasing' ? 'continue declining' : 'remain stable'}</li>
            <li>• Prediction confidence: {(trend.rSquared * 100).toFixed(0)}% - {trend.rSquared > 0.7 ? 'High reliability' : trend.rSquared > 0.4 ? 'Moderate reliability' : 'Low reliability, more data needed'}</li>
            {targetValue && monthsToTarget !== null && monthsToTarget > 0 && (
              <li>• At current rate, target value ({targetValue}) should be reached in approximately {monthsToTarget} months</li>
            )}
            {targetValue && trend.slope <= 0 && (
              <li className="text-amber-600 dark:text-amber-400">• Warning: Current trend suggests target may not be achievable without intervention adjustment</li>
            )}
          </ul>
        </div>

        <div className="text-xs text-muted-foreground">
          Note: Predictions are based on linear regression modeling and assume continuation of current conditions. 
          External factors may influence actual outcomes.
        </div>
      </CardContent>
    </Card>
  );
};
