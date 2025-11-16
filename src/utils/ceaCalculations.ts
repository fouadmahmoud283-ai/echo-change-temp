import type { CEAIntervention, CEAInterventionCost, CEAInterventionOutcome } from '@/types/cea';

export interface InterventionWithData extends CEAIntervention {
  costs: CEAInterventionCost[];
  outcomes: CEAInterventionOutcome[];
}

export interface CEACalculationResult {
  interventionId: string;
  interventionName: string;
  totalCost: number;
  totalOutcome: number;
  cer: number | null;
  dominance?: 'dominated' | 'dominant' | 'neutral';
}

export interface ICERResult {
  interventionA: string;
  interventionB: string;
  incrementalCost: number;
  incrementalOutcome: number;
  icer: number | null;
  interpretation: string;
}

// Convert different time periods to annual cost
export const annualizeCost = (amount: number, timePeriod: string): number => {
  switch (timePeriod) {
    case 'monthly':
      return amount * 12;
    case 'annual':
      return amount;
    case 'one-time':
    default:
      return amount;
  }
};

// Apply discount rate to future costs
export const applyDiscountRate = (
  cost: number,
  year: number,
  discountRate: number
): number => {
  return cost / Math.pow(1 + discountRate, year);
};

// Calculate total cost for an intervention
export const calculateTotalCost = (
  costs: CEAInterventionCost[],
  timeHorizon: '1_year' | '5_years' | 'lifetime' = '1_year',
  discountRate: number = 0.03
): number => {
  const years = timeHorizon === '1_year' ? 1 : timeHorizon === '5_years' ? 5 : 10;
  
  let totalCost = 0;
  
  costs.forEach((cost) => {
    const annualCost = annualizeCost(cost.amount, cost.time_period);
    
    if (cost.time_period === 'one-time') {
      totalCost += cost.amount;
    } else {
      for (let year = 0; year < years; year++) {
        totalCost += applyDiscountRate(annualCost, year, discountRate);
      }
    }
  });
  
  return totalCost;
};

// Calculate total outcome for an intervention
export const calculateTotalOutcome = (outcomes: CEAInterventionOutcome[]): number => {
  return outcomes.reduce((total, outcome) => {
    const value = outcome.actual_value || outcome.target_value || 0;
    return total + value;
  }, 0);
};

// Calculate Cost-Effectiveness Ratio (CER) for an intervention
export const calculateCER = (
  intervention: InterventionWithData,
  timeHorizon: '1_year' | '5_years' | 'lifetime' = '1_year',
  discountRate: number = 0.03
): CEACalculationResult => {
  const totalCost = calculateTotalCost(intervention.costs, timeHorizon, discountRate);
  const totalOutcome = calculateTotalOutcome(intervention.outcomes);
  
  const cer = totalOutcome > 0 ? totalCost / totalOutcome : null;
  
  return {
    interventionId: intervention.id,
    interventionName: intervention.name,
    totalCost,
    totalOutcome,
    cer,
  };
};

// Calculate Incremental Cost-Effectiveness Ratio (ICER)
export const calculateICER = (
  interventionA: CEACalculationResult,
  interventionB: CEACalculationResult
): ICERResult => {
  const incrementalCost = interventionB.totalCost - interventionA.totalCost;
  const incrementalOutcome = interventionB.totalOutcome - interventionA.totalOutcome;
  
  let icer: number | null = null;
  let interpretation = '';
  
  if (incrementalOutcome === 0) {
    interpretation = 'No difference in outcomes';
    if (incrementalCost < 0) {
      interpretation = `${interventionA.interventionName} is dominant (lower cost, same outcome)`;
    } else if (incrementalCost > 0) {
      interpretation = `${interventionB.interventionName} is dominated (higher cost, same outcome)`;
    }
  } else if (incrementalOutcome > 0) {
    if (incrementalCost < 0) {
      interpretation = `${interventionB.interventionName} is dominant (lower cost, better outcome)`;
    } else {
      icer = incrementalCost / incrementalOutcome;
      interpretation = `${interventionB.interventionName} costs $${icer.toFixed(2)} more per additional unit of outcome`;
    }
  } else {
    // incrementalOutcome < 0
    if (incrementalCost > 0) {
      interpretation = `${interventionB.interventionName} is dominated (higher cost, worse outcome)`;
    } else {
      interpretation = `${interventionA.interventionName} is dominant (lower cost, better outcome)`;
    }
  }
  
  return {
    interventionA: interventionA.interventionName,
    interventionB: interventionB.interventionName,
    incrementalCost,
    incrementalOutcome,
    icer,
    interpretation,
  };
};

// Sensitivity Analysis Types
export interface ParameterRange {
  parameterId: string;
  parameterName: string;
  baseValue: number;
  minValue: number;
  maxValue: number;
  parameterType: 'cost' | 'outcome';
  interventionId: string;
}

// Multi-Way Sensitivity Analysis Types
export interface MultiWayParameter extends ParameterRange {}

export interface ProbabilityDistribution {
  type: 'normal' | 'uniform' | 'triangular';
  mean?: number;
  stdDev?: number;
  min: number;
  max: number;
  mode?: number;
}

export interface ScenarioDefinition {
  name: string;
  scenarioName: string;
  description?: string;
  parameters: Array<{
    parameterId: string;
    value: number;
  }>;
}

export interface MultiWayAnalysisResult {
  param1Values: number[];
  param2Values: number[];
  cerMatrix: number[][];
  param1Name: string;
  param2Name: string;
}

// Individual multi-way result point
export interface MultiWayResult {
  parameterValues: { [parameterId: string]: number };
  cer: number;
  cost: number;
  outcome: number;
}

export interface ProbabilityAnalysisResult {
  iterations: number;
  results: Array<{
    cer: number;
    cost: number;
    outcome: number;
  }>;
  mean: number;
  median: number;
  stdDev: number;
  percentile95: number;
  percentile5: number;
  percentile25?: number;
  percentile50?: number;
  percentile75?: number;
  cerDistribution: number[]; // Array of CER values from all iterations
  parameterId: string;
  parameterName: string;
  distribution: ProbabilityDistribution;
  meanCER: number;
  standardDeviation: number;
}

// Alias for compatibility
export type ProbabilitySensitivityResult = ProbabilityAnalysisResult;

export interface SensitivityResult {
  parameterId: string;
  parameterName: string;
  baseValue: number;
  lowValue: number;
  highValue: number;
  baseCER: number;
  lowCER: number;
  highCER: number;
  impact: number;
  interventionId: string;
}

// Run one-way sensitivity analysis
export const runSensitivityAnalysis = (
  interventions: InterventionWithData[],
  parameters: ParameterRange[],
  timeHorizon: '1_year' | '5_years' | 'lifetime' = '1_year',
  discountRate: number = 0.03
): SensitivityResult[] => {
  const results: SensitivityResult[] = [];

  parameters.forEach((param) => {
    const intervention = interventions.find(i => i.id === param.interventionId);
    if (!intervention) return;

    // Calculate base CER
    const baseCER = calculateCER(intervention, timeHorizon, discountRate);

    // Calculate CER with low parameter value
    const lowIntervention = { ...intervention };
    if (param.parameterType === 'cost') {
      lowIntervention.costs = intervention.costs.map(c =>
        c.id === param.parameterId ? { ...c, amount: param.minValue } : c
      );
    } else {
      lowIntervention.outcomes = intervention.outcomes.map(o =>
        o.id === param.parameterId ? { ...o, target_value: param.minValue, actual_value: param.minValue } : o
      );
    }
    const lowCER = calculateCER(lowIntervention, timeHorizon, discountRate);

    // Calculate CER with high parameter value
    const highIntervention = { ...intervention };
    if (param.parameterType === 'cost') {
      highIntervention.costs = intervention.costs.map(c =>
        c.id === param.parameterId ? { ...c, amount: param.maxValue } : c
      );
    } else {
      highIntervention.outcomes = intervention.outcomes.map(o =>
        o.id === param.parameterId ? { ...o, target_value: param.maxValue, actual_value: param.maxValue } : o
      );
    }
    const highCER = calculateCER(highIntervention, timeHorizon, discountRate);

    // Calculate impact (range of CER change)
    const impact = Math.abs((highCER.cer || 0) - (lowCER.cer || 0));

    results.push({
      parameterId: param.parameterId,
      parameterName: param.parameterName,
      baseValue: param.baseValue,
      lowValue: param.minValue,
      highValue: param.maxValue,
      baseCER: baseCER.cer || 0,
      lowCER: lowCER.cer || 0,
      highCER: highCER.cer || 0,
      impact,
      interventionId: param.interventionId,
    });
  });

  // Sort by impact (highest first) for tornado diagram
  return results.sort((a, b) => b.impact - a.impact);
};

// Perform dominance analysis
export const performDominanceAnalysis = (
  results: CEACalculationResult[]
): CEACalculationResult[] => {
  const sortedResults = [...results].sort((a, b) => a.totalCost - b.totalCost);
  
  return sortedResults.map((result, index) => {
    let dominance: 'dominated' | 'dominant' | 'neutral' = 'neutral';
    
    // Check if dominated by any other intervention
    for (let i = 0; i < sortedResults.length; i++) {
      if (i === index) continue;
      
      const other = sortedResults[i];
      
      // Dominated if another intervention has lower cost AND better outcome
      if (other.totalCost <= result.totalCost && other.totalOutcome >= result.totalOutcome) {
        if (other.totalCost < result.totalCost || other.totalOutcome > result.totalOutcome) {
          dominance = 'dominated';
          break;
        }
      }
    }
    
    // Check if dominant over any other intervention
    if (dominance === 'neutral') {
      for (let i = 0; i < sortedResults.length; i++) {
        if (i === index) continue;
        
        const other = sortedResults[i];
        
        // Dominant if lower cost AND better outcome
        if (result.totalCost <= other.totalCost && result.totalOutcome >= other.totalOutcome) {
          if (result.totalCost < other.totalCost || result.totalOutcome > other.totalOutcome) {
            dominance = 'dominant';
            break;
          }
        }
      }
    }
    
    return { ...result, dominance };
  });
};
