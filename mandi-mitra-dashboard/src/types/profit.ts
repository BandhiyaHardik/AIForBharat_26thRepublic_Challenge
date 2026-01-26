/**
 * Profit Calculation Interface
 * Comprehensive cost breakdown and profit analysis
 */
export interface ProfitCalculation {
  /** Total revenue from selling produce */
  revenue: number;
  
  /** Detailed cost breakdown */
  costs: {
    /** Fuel cost for round trip */
    fuel: number;
    
    /** Fixed mandi tax */
    mandiTax: number;
    
    /** Labor charges */
    labor: number;
    
    /** Toll charges */
    tolls: number;
    
    /** Wait time costs (opportunity cost) */
    waitTime: number;
    
    /** Additional miscellaneous costs */
    miscellaneous?: number;
  };
  
  /** Net profit after all deductions */
  netProfit: number;
  
  /** Profit margin as percentage */
  profitMargin: number;
  
  /** Return on Investment as percentage */
  roi: number;
  
  /** Additional calculation metadata */
  metadata?: {
    /** Load weight used in calculation */
    loadWeight: number;
    
    /** Price per kg used */
    pricePerKg: number;
    
    /** Distance used for fuel calculation */
    distance: number;
    
    /** Fuel rate per km */
    fuelRatePerKm: number;
    
    /** Calculation timestamp */
    calculatedAt: Date;
  };
}

/**
 * Cost calculation constants
 */
export const COST_CONSTANTS = {
  /** Standard load weight in kg */
  STANDARD_LOAD_WEIGHT: 500,
  
  /** Fuel cost per km for round trip */
  FUEL_RATE_PER_KM: 8,
  
  /** Fixed costs */
  FIXED_COSTS: {
    MANDI_TAX: 200,
    LABOR: 150,
  },
  
  /** Wait time cost per minute (opportunity cost) */
  WAIT_TIME_COST_PER_MINUTE: 2,
  
  /** Average toll cost per 100km */
  TOLL_COST_PER_100KM: 50,
} as const;

/**
 * Helper function to calculate revenue
 */
export const calculateRevenue = (pricePerKg: number, loadWeight: number = COST_CONSTANTS.STANDARD_LOAD_WEIGHT): number => {
  return pricePerKg * loadWeight;
};

/**
 * Helper function to calculate fuel cost
 */
export const calculateFuelCost = (distance: number, fuelRatePerKm: number = COST_CONSTANTS.FUEL_RATE_PER_KM): number => {
  // Round trip calculation
  return distance * 2 * fuelRatePerKm;
};

/**
 * Helper function to calculate toll cost
 */
export const calculateTollCost = (distance: number): number => {
  // Estimate toll cost based on distance
  return Math.ceil(distance / 100) * COST_CONSTANTS.TOLL_COST_PER_100KM;
};

/**
 * Helper function to calculate wait time cost
 */
export const calculateWaitTimeCost = (waitTimeMinutes: number): number => {
  return waitTimeMinutes * COST_CONSTANTS.WAIT_TIME_COST_PER_MINUTE;
};

/**
 * Helper function to calculate total costs
 */
export const calculateTotalCosts = (
  distance: number,
  waitTimeMinutes: number,
  additionalCosts: Partial<ProfitCalculation['costs']> = {}
): ProfitCalculation['costs'] => {
  return {
    fuel: calculateFuelCost(distance),
    mandiTax: COST_CONSTANTS.FIXED_COSTS.MANDI_TAX,
    labor: COST_CONSTANTS.FIXED_COSTS.LABOR,
    tolls: calculateTollCost(distance),
    waitTime: calculateWaitTimeCost(waitTimeMinutes),
    ...additionalCosts,
  };
};

/**
 * Helper function to calculate profit margin
 */
export const calculateProfitMargin = (netProfit: number, revenue: number): number => {
  if (revenue === 0) return 0;
  return (netProfit / revenue) * 100;
};

/**
 * Helper function to calculate ROI
 */
export const calculateROI = (netProfit: number, totalCosts: number): number => {
  if (totalCosts === 0) return 0;
  return (netProfit / totalCosts) * 100;
};

/**
 * Main profit calculation function
 */
export const calculateProfit = (
  pricePerKg: number,
  distance: number,
  waitTimeMinutes: number,
  loadWeight: number = COST_CONSTANTS.STANDARD_LOAD_WEIGHT,
  additionalCosts: Partial<ProfitCalculation['costs']> = {}
): ProfitCalculation => {
  const revenue = calculateRevenue(pricePerKg, loadWeight);
  const costs = calculateTotalCosts(distance, waitTimeMinutes, additionalCosts);
  
  const totalCostAmount = Object.values(costs).reduce((sum, cost) => sum + (cost || 0), 0);
  const netProfit = revenue - totalCostAmount;
  const profitMargin = calculateProfitMargin(netProfit, revenue);
  const roi = calculateROI(netProfit, totalCostAmount);
  
  return {
    revenue,
    costs,
    netProfit,
    profitMargin,
    roi,
    metadata: {
      loadWeight,
      pricePerKg,
      distance,
      fuelRatePerKm: COST_CONSTANTS.FUEL_RATE_PER_KM,
      calculatedAt: new Date(),
    },
  };
};

/**
 * Profit comparison between multiple mandis
 */
export interface ProfitComparison {
  mandiId: string;
  mandiName: string;
  calculation: ProfitCalculation;
  rank: number;
  isRecommended: boolean;
}

/**
 * Helper function to format currency
 */
export const formatCurrency = (amount: number, locale: string = 'en-IN'): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Helper function to format percentage
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};