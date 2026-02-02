/**
 * Mandi Data Interface
 * Represents agricultural market information with all required fields
 */
export interface MandiData {
  /** Unique identifier for the mandi */
  id: string;
  
  /** Name of the mandi */
  name: string;
  
  /** Distance from farmer's location in kilometers */
  distance: number;
  
  /** Estimated travel time in minutes */
  travelTime: number;
  
  /** Current price per kilogram in INR */
  currentPrice: number;
  
  /** Price change trend */
  priceChange: 'up' | 'down' | 'stable';
  
  /** Price change percentage (positive for increase, negative for decrease) */
  priceChangePercent?: number;
  
  /** Legacy AI-generated score from 0-100 (kept for backward compatibility) */
  aiScore?: number;
  
  /** Current demand level */
  demandLevel: 'high' | 'medium' | 'low';
  
  /** Volume traded today in tons */
  volumeTraded: number;
  
  /** Expected wait time in minutes */
  waitTime: number;
  
  /** Number of active buyers */
  buyerCount: number;
  
  /** Whether this is the best choice for the farmer */
  isBestChoice: boolean;
  
  /** Additional mandi information */
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  
  /** Operating hours */
  operatingHours?: {
    open: string; // HH:MM format
    close: string; // HH:MM format
    isOpen: boolean;
  };
  
  /** Market fees and charges */
  fees?: {
    mandiTax: number; // Fixed mandi tax in INR
    commission: number; // Commission percentage
    laborCharges: number; // Labor charges in INR
  };
  
  /** Historical data */
  historical?: {
    averagePrice: number;
    highestPrice: number;
    lowestPrice: number;
    priceHistory: Array<{
      date: string;
      price: number;
    }>;
  };
}

/**
 * Price trend arrow mapping
 */
export const PRICE_TREND_ARROWS = {
  up: '↗️',
  down: '↘️',
  stable: '→',
} as const;

/**
 * Demand level color mapping for UI
 */
export const DEMAND_LEVEL_COLORS = {
  high: 'text-green-600 bg-green-100',
  medium: 'text-yellow-600 bg-yellow-100',
  low: 'text-red-600 bg-red-100',
} as const;

/**
 * AI Score color coding
 */
export const AI_SCORE_COLORS = {
  excellent: 'text-green-600 bg-green-100',
  positive: 'text-emerald-700 bg-emerald-100',
  neutral: 'text-yellow-700 bg-yellow-100',
  caution: 'text-orange-700 bg-orange-100',
  risk: 'text-red-700 bg-red-100',
} as const;

/**
 * Helper function to get AI score color class
 */
export const getAIScoreColor = (score: number): string => {
  if (score >= 90) return AI_SCORE_COLORS.excellent;
  if (score >= 75) return AI_SCORE_COLORS.positive;
  if (score >= 60) return AI_SCORE_COLORS.neutral;
  if (score >= 40) return AI_SCORE_COLORS.caution;
  return AI_SCORE_COLORS.risk;
};

/**
 * Helper function to get price trend arrow
 */
export const getPriceTrendArrow = (trend: MandiData['priceChange']): string => {
  return PRICE_TREND_ARROWS[trend];
};

/**
 * Helper function to get demand level color
 */
export const getDemandLevelColor = (level: MandiData['demandLevel']): string => {
  return DEMAND_LEVEL_COLORS[level];
};

/**
 * Mandi comparison result
 */
export interface MandiComparison {
  mandis: MandiData[];
  bestChoice: MandiData;
  recommendations: string[];
  lastUpdated: Date;
}

export type MandiAIInsightLabel = 'excellent' | 'positive' | 'neutral' | 'caution' | 'risk';

export interface MandiAIInsightReason {
  title: string;
  impact: 'positive' | 'negative';
  detail: string;
  weight: number;
}

export interface MandiAIInsight {
  mandiId: string;
  score: number;
  label: MandiAIInsightLabel;
  summary: string;
  recommendedAction: string;
  confidence: 'high' | 'medium' | 'low';
  signals: MandiAIInsightReason[];
  cautions: MandiAIInsightReason[];
}