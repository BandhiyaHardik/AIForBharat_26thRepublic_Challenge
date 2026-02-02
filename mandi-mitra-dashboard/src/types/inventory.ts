export type InventoryStatus = 'stored' | 'reserved' | 'in-transit' | 'sold' | 'archived';
export type InventoryCondition = 'fresh' | 'cooled' | 'dry' | 'processing';
export type InventoryUnit = 'kg' | 'quintal' | 'tonne';

export interface InventoryItem {
  _id: string;
  fid: string;
  crop: string;
  variety?: string;
  grade?: string;
  quantityKg: number;
  unit: InventoryUnit;
  status: InventoryStatus;
  condition: InventoryCondition;
  storageLocation?: string;
  minPricePerKg?: number;
  targetPricePerKg?: number;
  harvestDate?: string;
  expiresAt?: string;
  notes?: string;
  tags?: string[];
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryStats {
  totalLots: number;
  totalQuantityKg: number;
  reservedKg: number;
  inTransitKg: number;
  expiringSoon: number;
}

export interface InventoryReadinessTotals {
  activeLots: number;
  activeQuantityKg: number;
  storedLots: number;
  storedQuantityKg: number;
  reservedLots: number;
  reservedQuantityKg: number;
  inTransitLots: number;
  inTransitQuantityKg: number;
  soldLots: number;
  soldQuantityKg: number;
  expiringSoon: number;
}

export interface InventoryReadiness {
  headline: string;
  summary: string[];
  totals: InventoryReadinessTotals;
  updatedAt: string;
}

export interface InventoryHoldingSnapshot {
  crop: string;
  quantityKg: number;
  lastUpdated: string;
}

export interface InventoryListResponse {
  items: InventoryItem[];
  stats: InventoryStats;
  readiness: InventoryReadiness;
  holdings: InventoryHoldingSnapshot[];
}

export interface InventoryFormInput {
  crop: string;
  variety?: string;
  grade?: string;
  quantityKg: number;
  unit: InventoryUnit;
  status: InventoryStatus;
  condition: InventoryCondition;
  storageLocation?: string;
  minPricePerKg?: number;
  targetPricePerKg?: number;
  harvestDate?: string;
  expiresAt?: string;
  notes?: string;
  tags?: string[];
}

export interface InventoryFilters {
  status: InventoryStatus | 'all';
  search: string;
}
