/**
 * Market Alert Interface
 * Represents real-time market alerts and updates
 */
export interface MarketAlert {
  /** Unique identifier for the alert */
  id: string;
  
  /** Type of alert */
  type: 'price' | 'crowd' | 'weather' | 'transport' | 'general';
  
  /** Alert message content */
  message: string;
  
  /** Emoji indicator for the alert */
  emoji: string;
  
  /** When the alert was created */
  timestamp: Date;
  
  /** Priority level of the alert */
  priority: 'high' | 'medium' | 'low';
  
  /** Whether this alert is currently active */
  isActive: boolean;
  
  /** Mandi ID this alert relates to (optional) */
  mandiId?: string;
  
  /** Additional alert data */
  metadata?: {
    /** Price change amount for price alerts */
    priceChange?: number;
    
    /** Weather condition for weather alerts */
    weatherCondition?: string;
    
    /** Crowd level for crowd alerts */
    crowdLevel?: 'high' | 'medium' | 'low';
    
    /** Expected duration of the condition */
    expectedDuration?: number; // in minutes
  };
}

/**
 * Alert type configuration
 */
export interface AlertTypeConfig {
  type: MarketAlert['type'];
  emoji: string;
  color: string;
  bgColor: string;
  description: string;
}

/**
 * Alert type configurations
 */
export const ALERT_TYPE_CONFIGS: AlertTypeConfig[] = [
  {
    type: 'price',
    emoji: '📈',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    description: 'Price changes and market movements',
  },
  {
    type: 'crowd',
    emoji: '⚡',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    description: 'Crowd levels and wait times',
  },
  {
    type: 'weather',
    emoji: '🌧️',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    description: 'Weather conditions affecting markets',
  },
  {
    type: 'transport',
    emoji: '🚛',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    description: 'Transportation and route updates',
  },
  {
    type: 'general',
    emoji: '📢',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    description: 'General market announcements',
  },
];

/**
 * Priority level colors
 */
export const PRIORITY_COLORS = {
  high: 'border-red-500 bg-red-50',
  medium: 'border-yellow-500 bg-yellow-50',
  low: 'border-green-500 bg-green-50',
} as const;

/**
 * Helper function to get alert type configuration
 */
export const getAlertTypeConfig = (type: MarketAlert['type']): AlertTypeConfig | undefined => {
  return ALERT_TYPE_CONFIGS.find(config => config.type === type);
};

/**
 * Helper function to get priority color class
 */
export const getPriorityColor = (priority: MarketAlert['priority']): string => {
  return PRIORITY_COLORS[priority];
};

/**
 * Helper function to format timestamp for display
 */
export const formatAlertTimestamp = (timestamp: Date): string => {
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes} mins ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} days ago`;
};

/**
 * Market Intelligence Service Response
 */
export interface MarketIntelligence {
  alerts: MarketAlert[];
  lastUpdated: Date;
  isLive: boolean;
  totalActiveAlerts: number;
  highPriorityCount: number;
}

/**
 * Real-time market data
 */
export interface RealTimeMarketData {
  /** Current market status */
  status: 'open' | 'closed' | 'holiday';
  
  /** Overall market sentiment */
  sentiment: 'bullish' | 'bearish' | 'neutral';
  
  /** Active alerts */
  alerts: MarketAlert[];
  
  /** Market statistics */
  stats: {
    totalVolume: number;
    averagePrice: number;
    activeBuyers: number;
    activeSellers: number;
  };
  
  /** Last data update timestamp */
  lastUpdated: Date;
}