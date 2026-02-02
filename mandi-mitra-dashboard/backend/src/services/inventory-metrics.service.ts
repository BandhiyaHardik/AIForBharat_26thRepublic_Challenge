import { Types } from 'mongoose';
import { InventoryItem } from '../models/InventoryItem.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { User } from '../models/User.js';

const EXPIRY_WINDOW_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

const kgFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

const formatKg = (value: number) => `${kgFormatter.format(Number.isFinite(value) ? value : 0)} kg`;

export interface InventoryHoldingSnapshot {
  crop: string;
  quantityKg: number;
  lastUpdated: Date;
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

export interface InventoryReadinessSnapshot {
  headline: string;
  summary: string[];
  totals: InventoryReadinessTotals;
  updatedAt: Date;
}

export interface InventoryMetricsSummary {
  stats: {
    totalLots: number;
    totalQuantityKg: number;
    reservedKg: number;
    inTransitKg: number;
    expiringSoon: number;
  };
  holdings: InventoryHoldingSnapshot[];
  readiness: InventoryReadinessSnapshot;
}

export interface InventoryLike {
  quantityKg: number;
  status: 'stored' | 'reserved' | 'in-transit' | 'sold' | 'archived';
  crop: string;
  updatedAt: Date;
  expiresAt?: Date;
  archived?: boolean;
}

const buildHeadline = (totals: InventoryReadinessTotals) => {
  const readyKg = formatKg(totals.activeQuantityKg);
  return `Live lots: ${totals.activeLots} · Ready stock: ${readyKg}`;
};

const buildSummary = (totals: InventoryReadinessTotals, holdings: InventoryHoldingSnapshot[]) => {
  const summary: string[] = [
    `Ready inventory: ${formatKg(totals.activeQuantityKg)} across ${totals.activeLots} live lots`,
    `Reserved pipeline: ${totals.reservedLots} lots (${formatKg(totals.reservedQuantityKg)}) · Transit: ${totals.inTransitLots} lots (${formatKg(totals.inTransitQuantityKg)})`,
    `Storage buffer: ${totals.storedLots} lots (${formatKg(totals.storedQuantityKg)})${totals.expiringSoon ? ` · ${totals.expiringSoon} expiring soon` : ''}`,
  ];

  if (totals.soldLots > 0) {
    summary.push(`Cleared (sold): ${totals.soldLots} lots (${formatKg(totals.soldQuantityKg)})`);
  }

  const primaryHoldings = holdings.slice(0, 3)
    .map((holding) => `${holding.crop} (${formatKg(holding.quantityKg)})`);

  summary.push(
    `Primary holdings: ${primaryHoldings.length > 0 ? primaryHoldings.join(', ') : 'Set up your holdings'}`,
  );

  return summary;
};

export const calculateInventoryMetrics = (items: InventoryLike[]): InventoryMetricsSummary => {
  const stats = {
    totalLots: 0,
    totalQuantityKg: 0,
    reservedKg: 0,
    inTransitKg: 0,
    expiringSoon: 0,
  };

  const totals: InventoryReadinessTotals = {
    activeLots: 0,
    activeQuantityKg: 0,
    storedLots: 0,
    storedQuantityKg: 0,
    reservedLots: 0,
    reservedQuantityKg: 0,
    inTransitLots: 0,
    inTransitQuantityKg: 0,
    soldLots: 0,
    soldQuantityKg: 0,
    expiringSoon: 0,
  };

  const holdingsMap = new Map<string, { quantityKg: number; lastUpdated: Date }>();
  let latestUpdatedAt: Date | null = null;
  const now = Date.now();

  for (const item of items) {
    if (item.archived) {
      continue;
    }

    stats.totalLots += 1;
    stats.totalQuantityKg += item.quantityKg;

    if (item.status === 'reserved') {
      stats.reservedKg += item.quantityKg;
    }
    if (item.status === 'in-transit') {
      stats.inTransitKg += item.quantityKg;
    }

    if (item.expiresAt instanceof Date && item.expiresAt.getTime() - now <= EXPIRY_WINDOW_MS) {
      stats.expiringSoon += 1;
      totals.expiringSoon += 1;
    }

    if (!latestUpdatedAt || item.updatedAt > latestUpdatedAt) {
      latestUpdatedAt = new Date(item.updatedAt);
    }

    switch (item.status) {
      case 'stored':
        totals.storedLots += 1;
        totals.storedQuantityKg += item.quantityKg;
        totals.activeLots += 1;
        totals.activeQuantityKg += item.quantityKg;
        break;
      case 'reserved':
        totals.reservedLots += 1;
        totals.reservedQuantityKg += item.quantityKg;
        totals.activeLots += 1;
        totals.activeQuantityKg += item.quantityKg;
        break;
      case 'in-transit':
        totals.inTransitLots += 1;
        totals.inTransitQuantityKg += item.quantityKg;
        totals.activeLots += 1;
        totals.activeQuantityKg += item.quantityKg;
        break;
      case 'sold':
        totals.soldLots += 1;
        totals.soldQuantityKg += item.quantityKg;
        break;
      default:
        break;
    }

    if (item.status === 'stored' || item.status === 'reserved' || item.status === 'in-transit') {
      const existing = holdingsMap.get(item.crop) ?? { quantityKg: 0, lastUpdated: item.updatedAt };
      const nextQuantity = existing.quantityKg + item.quantityKg;
      const nextUpdated = item.updatedAt > existing.lastUpdated ? new Date(item.updatedAt) : existing.lastUpdated;
      holdingsMap.set(item.crop, { quantityKg: nextQuantity, lastUpdated: nextUpdated });
    }
  }

  const holdings: InventoryHoldingSnapshot[] = Array.from(holdingsMap.entries())
    .map(([crop, value]) => ({ crop, quantityKg: value.quantityKg, lastUpdated: value.lastUpdated }))
    .sort((a, b) => b.quantityKg - a.quantityKg);

  const readiness: InventoryReadinessSnapshot = {
    headline: buildHeadline(totals),
    summary: buildSummary(totals, holdings),
    totals,
    updatedAt: latestUpdatedAt ?? new Date(),
  };

  return {
    stats,
    holdings,
    readiness,
  };
};

export const loadInventoryMetricsForUser = async (userId: string): Promise<InventoryMetricsSummary> => {
  const userObjectId = new Types.ObjectId(userId);
  const items = await InventoryItem.find({ user: userObjectId, archived: false })
    .select('quantityKg status crop updatedAt expiresAt archived')
     .lean<InventoryLike[]>();

  return calculateInventoryMetrics(items);
};

export const syncProfileInventorySnapshot = async (userId: string): Promise<InventoryMetricsSummary> => {
  const metrics = await loadInventoryMetricsForUser(userId);
  const userObjectId = new Types.ObjectId(userId);

  let profile = await FarmerProfile.findOne({ user: userObjectId });

  if (!profile) {
    const user = await User.findById(userId).lean();
    profile = await FarmerProfile.create({
      user: userObjectId,
      location: 'Location pending',
      currentLoad: metrics.readiness.totals.activeQuantityKg,
      preferredLanguage: user?.preferredLanguage ?? 'en',
      textDirection: user?.textDirection ?? 'ltr',
      holdings: metrics.holdings,
      tags: [],
      contact: [],
      operations: [],
      insights: [],
      goals: [],
      photoUrl: null,
      annualRevenue: 0,
      rating: 0,
      aiReliability: 0,
      onTimePerformance: 0,
      activeContracts: 0,
    });
    return metrics;
  }

  profile.currentLoad = metrics.readiness.totals.activeQuantityKg;
  profile.holdings = metrics.holdings;
  await profile.save();

  return metrics;
};

export { EXPIRY_WINDOW_MS };
