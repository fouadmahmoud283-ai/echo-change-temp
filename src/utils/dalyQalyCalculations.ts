import { DALYParameter } from "@/hooks/useDALYParameters";
import { QALYParameter } from "@/hooks/useQALYParameters";

/**
 * Calculate Years of Life Lost (YLL) component of DALY
 */
export const calculateYLL = (
  mortalityRate: number,
  lifeExpectancy: number,
  ageAtDeath: number,
  discountRate: number = 0.03
): number => {
  const yearsLost = lifeExpectancy - ageAtDeath;
  if (yearsLost <= 0) return 0;

  // Apply discounting if specified
  if (discountRate > 0) {
    return (1 - Math.exp(-discountRate * yearsLost)) / discountRate;
  }
  return yearsLost;
};

/**
 * Calculate Years Lived with Disability (YLD) component of DALY
 */
export const calculateYLD = (
  disabilityWeight: number,
  duration: number,
  incidenceRate: number,
  discountRate: number = 0.03,
  ageWeighting: boolean = false,
  age: number = 0
): number => {
  let yld = disabilityWeight * duration * incidenceRate;

  // Apply age weighting if enabled (optional, based on GBD methodology)
  if (ageWeighting) {
    const ageWeight = 0.1658 * age * Math.exp(-0.04 * age);
    yld *= (1 + ageWeight);
  }

  // Apply discounting
  if (discountRate > 0 && duration > 0) {
    const discountFactor = (1 - Math.exp(-discountRate * duration)) / discountRate;
    yld *= discountFactor;
  }

  return yld;
};

/**
 * Calculate total DALY for a condition
 */
export const calculateDALY = (parameter: DALYParameter): {
  yll: number;
  yld: number;
  totalDALY: number;
  dalyPer1000: number;
} => {
  const incidenceRate = parameter.incidence_rate || 0;
  const mortalityRate = parameter.mortality_rate || 0;

  // Calculate YLD
  const yld = calculateYLD(
    parameter.disability_weight,
    parameter.duration_years,
    incidenceRate,
    parameter.discount_rate,
    parameter.age_weighting_enabled,
    parameter.age_at_onset
  );

  // Calculate YLL (if mortality data is available)
  const avgAgeAtDeath = parameter.age_at_onset + parameter.duration_years / 2;
  const yll = mortalityRate > 0
    ? calculateYLL(mortalityRate, parameter.life_expectancy, avgAgeAtDeath, parameter.discount_rate)
    : 0;

  const totalDALY = yld + yll;
  const dalyPer1000 = totalDALY * 1000;

  return {
    yll,
    yld,
    totalDALY,
    dalyPer1000,
  };
};

/**
 * Calculate QALYs gained from an intervention
 */
export const calculateQALY = (parameter: QALYParameter): {
  qalyGained: number;
  baselineQALY: number;
  interventionQALY: number;
  qalyPerPerson: number;
} => {
  const baselineUtility = parameter.baseline_utility || 0;
  const interventionUtility = parameter.utility_score;
  const duration = parameter.duration_years;

  // Calculate QALYs
  const baselineQALY = baselineUtility * duration;
  const interventionQALY = interventionUtility * duration;
  const qalyGained = interventionQALY - baselineQALY;

  // Per person calculation
  const qalyPerPerson = qalyGained;

  return {
    qalyGained,
    baselineQALY,
    interventionQALY,
    qalyPerPerson,
  };
};

/**
 * Calculate cost per DALY averted
 */
export const calculateCostPerDALYAverted = (
  totalCost: number,
  dalyAverted: number
): number => {
  if (dalyAverted === 0) return 0;
  return totalCost / dalyAverted;
};

/**
 * Calculate cost per QALY gained
 */
export const calculateCostPerQALY = (
  totalCost: number,
  qalyGained: number
): number => {
  if (qalyGained === 0) return 0;
  return totalCost / qalyGained;
};

/**
 * Calculate Incremental Cost-Effectiveness Ratio (ICER) for DALY
 */
export const calculateICERForDALY = (
  costIntervention: number,
  costComparator: number,
  dalyIntervention: number,
  dalyComparator: number
): {
  icer: number;
  incrementalCost: number;
  incrementalEffect: number;
  interpretation: string;
} => {
  const incrementalCost = costIntervention - costComparator;
  const incrementalEffect = dalyComparator - dalyIntervention; // Note: reduction in DALYs is positive
  
  let icer = 0;
  let interpretation = "";

  if (incrementalEffect === 0) {
    interpretation = "No difference in health outcomes";
  } else if (incrementalEffect < 0) {
    interpretation = "Intervention is dominated (worse outcomes, more costly)";
  } else {
    icer = incrementalCost / incrementalEffect;
    
    if (icer < 0) {
      interpretation = "Intervention dominates (better outcomes, less costly)";
    } else if (icer < 1000) {
      interpretation = "Highly cost-effective (< $1,000 per DALY averted)";
    } else if (icer < 5000) {
      interpretation = "Cost-effective (< $5,000 per DALY averted)";
    } else {
      interpretation = "Not cost-effective (> $5,000 per DALY averted)";
    }
  }

  return {
    icer,
    incrementalCost,
    incrementalEffect,
    interpretation,
  };
};

/**
 * Calculate Incremental Cost-Effectiveness Ratio (ICER) for QALY
 */
export const calculateICERForQALY = (
  costIntervention: number,
  costComparator: number,
  qalyIntervention: number,
  qalyComparator: number,
  willingness_to_pay: number = 50000
): {
  icer: number;
  incrementalCost: number;
  incrementalEffect: number;
  interpretation: string;
} => {
  const incrementalCost = costIntervention - costComparator;
  const incrementalEffect = qalyIntervention - qalyComparator;
  
  let icer = 0;
  let interpretation = "";

  if (incrementalEffect === 0) {
    interpretation = "No difference in health outcomes";
  } else if (incrementalEffect < 0 && incrementalCost > 0) {
    interpretation = "Intervention is dominated (worse outcomes, more costly)";
  } else if (incrementalEffect > 0 && incrementalCost < 0) {
    interpretation = "Intervention dominates (better outcomes, less costly)";
  } else {
    icer = incrementalCost / incrementalEffect;
    
    if (icer < 0) {
      interpretation = "Cost-saving";
    } else if (icer < willingness_to_pay) {
      interpretation = `Cost-effective at WTP threshold of $${willingness_to_pay.toLocaleString()} per QALY`;
    } else {
      interpretation = `Not cost-effective at WTP threshold of $${willingness_to_pay.toLocaleString()} per QALY`;
    }
  }

  return {
    icer,
    incrementalCost,
    incrementalEffect,
    interpretation,
  };
};
