import type { ThemePreferences } from './theme';
/**
 * Central export file for all TypeScript types and interfaces
 * Mandi-Mitra Dashboard Type Definitions
 */

// Farmer-related types
export type {
  FarmerProfile,
  LanguageConfig,
} from './farmer';

export {
  SUPPORTED_LANGUAGES,
  getLanguageConfig,
  getTextDirection,
} from './farmer';

// Mandi-related types
export type {
  MandiData,
  MandiComparison,
} from './mandi';

export {
  PRICE_TREND_ARROWS,
  DEMAND_LEVEL_COLORS,
  AI_SCORE_COLORS,
  getAIScoreColor,
  getPriceTrendArrow,
  getDemandLevelColor,
} from './mandi';

// Market intelligence types
export type {
  MarketAlert,
  AlertTypeConfig,
  MarketIntelligence,
  RealTimeMarketData,
} from './market';

export {
  ALERT_TYPE_CONFIGS,
  PRIORITY_COLORS,
  getAlertTypeConfig,
  getPriorityColor,
  formatAlertTimestamp,
} from './market';

// Profit calculation types
export type {
  ProfitCalculation,
  ProfitComparison,
} from './profit';

export type {
  UserRole,
  AdminUserSummary,
  AdminUserListResponse,
  AdminRoleUpdateResponse,
  AdminCreateUserRequest,
  AdminCreateUserResponse,
} from './user';

export { USER_ROLES } from './user';

export {
  COST_CONSTANTS,
  calculateRevenue,
  calculateFuelCost,
  calculateTollCost,
  calculateWaitTimeCost,
  calculateTotalCosts,
  calculateProfitMargin,
  calculateROI,
  calculateProfit,
  formatCurrency,
  formatPercentage,
} from './profit';

// Theme-related types
export type {
  ThemeMode,
  ThemeConfig,
  ThemePreferences,
  ThemeCSSVariables,
} from './theme';

export {
  THEME_CONFIGS,
  getThemeConfig,
  themeConfigToCSSVariables,
  getSystemThemePreference,
  prefersReducedMotion,
  prefersHighContrast,
} from './theme';

// Inventory types
export type {
  InventoryItem,
  InventoryStats,
  InventoryListResponse,
  InventoryFormInput,
  InventoryFilters,
  InventoryStatus,
  InventoryCondition,
  InventoryUnit,
  InventoryReadiness,
  InventoryReadinessTotals,
  InventoryHoldingSnapshot,
} from './inventory';

// Common utility types
export interface APIResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  success: boolean;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  details?: unknown;
  };
  timestamp: Date;
}

// Loading states
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Component props base interface
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  'data-testid'?: string;
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface FormState<T> {
  data: T;
  errors: ValidationError[];
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
}

// Geolocation types
export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface Location {
  coordinates: Coordinates;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

// Time-related types
export interface TimeRange {
  start: Date;
  end: Date;
}

export interface BusinessHours {
  open: string; // HH:MM format
  close: string; // HH:MM format
  isOpen: boolean;
  timezone: string;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  actions?: Array<{
    label: string;
    action: () => void;
  }>;
}

// Analytics types
export interface AnalyticsEvent {
  event: string;
  properties: Record<string, unknown>;
  timestamp: Date;
  userId?: string;
  sessionId: string;
}

// Feature flags
export interface FeatureFlag {
  key: string;
  enabled: boolean;
  description: string;
  rolloutPercentage?: number;
}

// App configuration
export interface AppConfig {
  version: string;
  environment: 'development' | 'staging' | 'production';
  apiBaseUrl: string;
  features: FeatureFlag[];
  theme: ThemePreferences;
  locale: string;
  debug: boolean;
}