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
