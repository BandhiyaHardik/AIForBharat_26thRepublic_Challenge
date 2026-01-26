/**
 * Profit Calculator Utility
 * Comprehensive cost calculation and profit analysis for farmers
 */

import type { ProfitCalculation } from '../types/profit';
import { 
  COST_CONSTANTS,
  calculateTotalCosts,
  calculateProfit
} from '../types/profit';

export class ProfitCalculator {
  private loadWeight: number;
  private fuelRatePerKm: number;

  constructor(loadWeight: number = COST_CONSTANTS.STANDARD_LOAD_WEIGHT, fuelRatePerKm: number = COST_CONSTANTS.FUEL_RATE_PER_KM) {
    this.loadWeight = loadWeight;
    this.fuelRatePerKm = fuelRatePerKm;
  }

  /**
   * Calculate comprehensive profit for a mandi option
   */
  calculateMandiProfit(
    pricePerKg: number,
    distance: number,
    waitTimeMinutes: number,
    additionalCosts: Partial<ProfitCalculation['costs']> = {}
  ): ProfitCalculation {
    return calculateProfit(pricePerKg, distance, waitTimeMinutes, this.loadWeight, additionalCosts);
  }

  /**
   * Compare multiple mandis and return sorted results
   */
  compareMandiProfits(mandis: Array<{
    id: string;
    name: string;
    pricePerKg: number;
    distance: number;
    waitTimeMinutes: number;
    additionalCosts?: Partial<ProfitCalculation['costs']>;
  }>): Array<{
    id: string;
    name: string;
    calculation: ProfitCalculation;
    rank: number;
    isRecommended: boolean;
  }> {
    // Calculate profits for all mandis
    const results = mandis.map(mandi => ({
      id: mandi.id,
      name: mandi.name,
      calculation: this.calculateMandiProfit(
        mandi.pricePerKg,
        mandi.distance,
        mandi.waitTimeMinutes,
        mandi.additionalCosts
      ),
      rank: 0,
      isRecommended: false,
    }));

    // Sort by net profit (descending)
    results.sort((a, b) => b.calculation.netProfit - a.calculation.netProfit);

    // Assign ranks and mark best choice
    results.forEach((result, index) => {
      result.rank = index + 1;
      result.isRecommended = index === 0; // Best profit is recommended
    });

    return results;
  }

  /**
   * Get detailed cost breakdown for display
   */
  getCostBreakdown(
    pricePerKg: number,
    distance: number,
    waitTimeMinutes: number,
    additionalCosts: Partial<ProfitCalculation['costs']> = {}
  ): {
    revenue: { amount: number; description: string };
    costs: Array<{ category: string; amount: number; description: string }>;
    netProfit: number;
    profitMargin: number;
    roi: number;
  } {
    const calculation = this.calculateMandiProfit(pricePerKg, distance, waitTimeMinutes, additionalCosts);

    return {
      revenue: {
        amount: calculation.revenue,
        description: `${pricePerKg}/kg × ${this.loadWeight}kg`
      },
      costs: [
        {
          category: 'Fuel Cost',
          amount: calculation.costs.fuel,
          description: `${distance}km × 2 (round trip) × ₹${this.fuelRatePerKm}/km`
        },
        {
          category: 'Mandi Tax',
          amount: calculation.costs.mandiTax,
          description: 'Fixed mandi entry tax'
        },
        {
          category: 'Labor Charges',
          amount: calculation.costs.labor,
          description: 'Loading/unloading labor'
        },
        {
          category: 'Toll Charges',
          amount: calculation.costs.tolls,
          description: 'Highway toll charges'
        },
        {
          category: 'Wait Time Cost',
          amount: calculation.costs.waitTime,
          description: `${waitTimeMinutes} minutes × ₹${COST_CONSTANTS.WAIT_TIME_COST_PER_MINUTE}/min`
        },
        ...(calculation.costs.miscellaneous ? [{
          category: 'Miscellaneous',
          amount: calculation.costs.miscellaneous,
          description: 'Other expenses'
        }] : [])
      ].filter(cost => cost.amount > 0),
      netProfit: calculation.netProfit,
      profitMargin: calculation.profitMargin,
      roi: calculation.roi
    };
  }

  /**
   * Calculate break-even price per kg
   */
  calculateBreakEvenPrice(
    distance: number,
    waitTimeMinutes: number,
    additionalCosts: Partial<ProfitCalculation['costs']> = {}
  ): number {
    const costs = calculateTotalCosts(distance, waitTimeMinutes, additionalCosts);
    const totalCosts = Object.values(costs).reduce((sum, cost) => sum + (cost || 0), 0);
    return totalCosts / this.loadWeight;
  }

  /**
   * Get profit recommendations based on calculations
   */
  getProfitRecommendations(
    calculations: Array<{
      name: string;
      calculation: ProfitCalculation;
    }>
  ): {
    bestChoice: string;
    recommendations: string[];
    warnings: string[];
  } {
    const sortedByProfit = [...calculations].sort((a, b) => b.calculation.netProfit - a.calculation.netProfit);
    const best = sortedByProfit[0];
    
    const recommendations: string[] = [];
    const warnings: string[] = [];

    // Best choice recommendation
    if (best.calculation.netProfit > 0) {
      recommendations.push(`${best.name} offers the highest profit of ₹${best.calculation.netProfit.toLocaleString()}`);
    }

    // Profit margin analysis
    if (best.calculation.profitMargin > 20) {
      recommendations.push(`Excellent profit margin of ${best.calculation.profitMargin.toFixed(1)}%`);
    } else if (best.calculation.profitMargin > 10) {
      recommendations.push(`Good profit margin of ${best.calculation.profitMargin.toFixed(1)}%`);
    } else if (best.calculation.profitMargin > 0) {
      warnings.push(`Low profit margin of ${best.calculation.profitMargin.toFixed(1)}%`);
    }

    // ROI analysis
    if (best.calculation.roi > 50) {
      recommendations.push(`High return on investment: ${best.calculation.roi.toFixed(1)}%`);
    } else if (best.calculation.roi > 25) {
      recommendations.push(`Moderate ROI: ${best.calculation.roi.toFixed(1)}%`);
    } else if (best.calculation.roi > 0) {
      warnings.push(`Low ROI: ${best.calculation.roi.toFixed(1)}%`);
    }

    // Loss warnings
    calculations.forEach(calc => {
      if (calc.calculation.netProfit < 0) {
        warnings.push(`${calc.name} would result in a loss of ₹${Math.abs(calc.calculation.netProfit).toLocaleString()}`);
      }
    });

    return {
      bestChoice: best.name,
      recommendations,
      warnings
    };
  }

  /**
   * Calculate savings compared to other options
   */
  calculateSavings(
    bestOption: ProfitCalculation,
    otherOptions: ProfitCalculation[]
  ): Array<{ savings: number; percentage: number }> {
    return otherOptions.map(option => {
      const savings = bestOption.netProfit - option.netProfit;
      const percentage = option.netProfit > 0 
        ? (savings / option.netProfit) * 100 
        : 0;
      
      return { savings, percentage };
    });
  }

  /**
   * Get cost optimization suggestions
   */
  getCostOptimizationSuggestions(
    calculation: ProfitCalculation
  ): string[] {
    const suggestions: string[] = [];
    const totalCosts = Object.values(calculation.costs).reduce((sum, cost) => sum + (cost || 0), 0);

    // Fuel cost optimization
    if (calculation.costs.fuel / totalCosts > 0.4) {
      suggestions.push('Consider carpooling or shared transport to reduce fuel costs');
    }

    // Wait time optimization
    if (calculation.costs.waitTime > 100) {
      suggestions.push('Visit during off-peak hours to reduce waiting time');
    }

    // Load optimization
    if (this.loadWeight < COST_CONSTANTS.STANDARD_LOAD_WEIGHT) {
      suggestions.push('Consider increasing load size to improve cost efficiency');
    }

    // Profit margin suggestions
    if (calculation.profitMargin < 15) {
      suggestions.push('Look for mandis with higher prices or lower transportation costs');
    }

    return suggestions;
  }
}

// Export singleton instance
export const profitCalculator = new ProfitCalculator();

export default ProfitCalculator;