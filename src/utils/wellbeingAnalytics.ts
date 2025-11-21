// Statistical analysis utilities for well-being data

interface DataPoint {
  date: string;
  value: number;
}

export interface TrendAnalysis {
  slope: number;
  direction: 'increasing' | 'decreasing' | 'stable';
  changePercentage: number;
  rSquared: number;
  prediction: number[];
}

export interface SignificanceTest {
  pValue: number;
  isSignificant: boolean;
  confidenceLevel: number;
  effect: 'positive' | 'negative' | 'none';
}

// Linear regression for trend analysis
export const calculateTrend = (data: DataPoint[]): TrendAnalysis => {
  if (data.length < 2) {
    return {
      slope: 0,
      direction: 'stable',
      changePercentage: 0,
      rSquared: 0,
      prediction: []
    };
  }

  const n = data.length;
  const xValues = data.map((_, i) => i);
  const yValues = data.map(d => d.value);

  const sumX = xValues.reduce((a, b) => a + b, 0);
  const sumY = yValues.reduce((a, b) => a + b, 0);
  const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
  const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
  const sumYY = yValues.reduce((sum, y) => sum + y * y, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Calculate R-squared
  const yMean = sumY / n;
  const ssTotal = yValues.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
  const ssResidual = yValues.reduce((sum, y, i) => {
    const predicted = slope * xValues[i] + intercept;
    return sum + Math.pow(y - predicted, 2);
  }, 0);
  const rSquared = 1 - (ssResidual / ssTotal);

  // Generate predictions for next 3 time points
  const prediction = [n, n + 1, n + 2].map(x => slope * x + intercept);

  const firstValue = yValues[0];
  const lastValue = yValues[yValues.length - 1];
  const changePercentage = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;

  let direction: 'increasing' | 'decreasing' | 'stable';
  if (Math.abs(slope) < 0.01) direction = 'stable';
  else if (slope > 0) direction = 'increasing';
  else direction = 'decreasing';

  return {
    slope,
    direction,
    changePercentage,
    rSquared,
    prediction
  };
};

// T-test for statistical significance
export const calculateSignificance = (
  baseline: number[],
  intervention: number[]
): SignificanceTest => {
  if (baseline.length < 2 || intervention.length < 2) {
    return {
      pValue: 1,
      isSignificant: false,
      confidenceLevel: 0,
      effect: 'none'
    };
  }

  const mean1 = baseline.reduce((a, b) => a + b, 0) / baseline.length;
  const mean2 = intervention.reduce((a, b) => a + b, 0) / intervention.length;

  const variance1 = baseline.reduce((sum, x) => sum + Math.pow(x - mean1, 2), 0) / (baseline.length - 1);
  const variance2 = intervention.reduce((sum, x) => sum + Math.pow(x - mean2, 2), 0) / (intervention.length - 1);

  const pooledVariance = Math.sqrt((variance1 / baseline.length) + (variance2 / intervention.length));
  const tStatistic = Math.abs((mean2 - mean1) / pooledVariance);

  // Simplified p-value approximation
  const df = baseline.length + intervention.length - 2;
  const pValue = Math.max(0.001, Math.min(0.999, 1 / (1 + tStatistic * Math.sqrt(df))));

  const isSignificant = pValue < 0.05;
  const confidenceLevel = (1 - pValue) * 100;

  let effect: 'positive' | 'negative' | 'none';
  if (!isSignificant) effect = 'none';
  else if (mean2 > mean1) effect = 'positive';
  else effect = 'negative';

  return {
    pValue,
    isSignificant,
    confidenceLevel,
    effect
  };
};

// Moving average for smoothing
export const calculateMovingAverage = (data: DataPoint[], window: number = 3): DataPoint[] => {
  if (data.length < window) return data;

  return data.map((point, index) => {
    const start = Math.max(0, index - Math.floor(window / 2));
    const end = Math.min(data.length, start + window);
    const windowData = data.slice(start, end);
    const avgValue = windowData.reduce((sum, d) => sum + d.value, 0) / windowData.length;

    return {
      date: point.date,
      value: avgValue
    };
  });
};

// Cohen's d for effect size
export const calculateEffectSize = (baseline: number[], intervention: number[]): number => {
  if (baseline.length < 2 || intervention.length < 2) return 0;

  const mean1 = baseline.reduce((a, b) => a + b, 0) / baseline.length;
  const mean2 = intervention.reduce((a, b) => a + b, 0) / intervention.length;

  const variance1 = baseline.reduce((sum, x) => sum + Math.pow(x - mean1, 2), 0) / (baseline.length - 1);
  const variance2 = intervention.reduce((sum, x) => sum + Math.pow(x - mean2, 2), 0) / (intervention.length - 1);

  const pooledSD = Math.sqrt((variance1 + variance2) / 2);

  return (mean2 - mean1) / pooledSD;
};
