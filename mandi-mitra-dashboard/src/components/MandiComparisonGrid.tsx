/**
 * Mandi Comparison Grid Component
 * Displays detailed comparison of different mandis with profit calculations
 */

import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, TrendingUp, Clock, Navigation2 } from 'lucide-react';
import type { MandiData } from '../types/mandi';
import { profitCalculator } from '../utils/ProfitCalculator';
import type { ProfitCalculation } from '../types/profit';
import MandiCard from './MandiCard';

interface MandiComparisonGridProps {
  className?: string;
  onNavigate?: (mandiId: string) => void;
}

// Mock mandi data
const mockMandiData: MandiData[] = [
  {
    id: 'kalupur',
    name: 'Kalupur Mandi',
    distance: 15,
    travelTime: 25,
    currentPrice: 48,
    priceChange: 'up',
    priceChangePercent: 8,
    aiScore: 94,
    demandLevel: 'high',
    volumeTraded: 1250,
    waitTime: 20,
    buyerCount: 45,
    isBestChoice: true,
    location: {
      latitude: 23.0225,
      longitude: 72.5714,
      address: 'Kalupur, Ahmedabad, Gujarat'
    },
    operatingHours: {
      open: '06:00',
      close: '14:00',
      isOpen: true
    },
    fees: {
      mandiTax: 200,
      commission: 2.5,
      laborCharges: 150
    }
  },
  {
    id: 'jamalpur',
    name: 'Jamalpur Mandi',
    distance: 22,
    travelTime: 35,
    currentPrice: 45,
    priceChange: 'stable',
    priceChangePercent: 0,
    aiScore: 72,
    demandLevel: 'medium',
    volumeTraded: 890,
    waitTime: 30,
    buyerCount: 32,
    isBestChoice: false,
    location: {
      latitude: 23.0395,
      longitude: 72.6347,
      address: 'Jamalpur, Ahmedabad, Gujarat'
    },
    operatingHours: {
      open: '06:30',
      close: '13:30',
      isOpen: true
    },
    fees: {
      mandiTax: 200,
      commission: 3.0,
      laborCharges: 150
    }
  },
  {
    id: 'naroda',
    name: 'Naroda Mandi',
    distance: 28,
    travelTime: 45,
    currentPrice: 42,
    priceChange: 'down',
    priceChangePercent: -3,
    aiScore: 58,
    demandLevel: 'low',
    volumeTraded: 650,
    waitTime: 40,
    buyerCount: 28,
    isBestChoice: false,
    location: {
      latitude: 23.0726,
      longitude: 72.6417,
      address: 'Naroda, Ahmedabad, Gujarat'
    },
    operatingHours: {
      open: '07:00',
      close: '13:00',
      isOpen: true
    },
    fees: {
      mandiTax: 200,
      commission: 3.5,
      laborCharges: 150
    }
  }
];

export const MandiComparisonGrid: React.FC<MandiComparisonGridProps> = ({
  className = '',
  onNavigate
}) => {
  const { t } = useTranslation();
  const [mandis] = useState<MandiData[]>(mockMandiData);

  const profitCalculations = useMemo((): Record<string, ProfitCalculation> => {
    const calculations: Record<string, ProfitCalculation> = {};
    mandis.forEach(mandi => {
      calculations[mandi.id] = profitCalculator.calculateMandiProfit(
        mandi.currentPrice,
        mandi.distance,
        mandi.waitTime
      );
    });
    return calculations;
  }, [mandis]);

  const bestMandi = useMemo(() => {
    return [...mandis].sort((a, b) => {
      const calcA = profitCalculations[a.id]?.netProfit ?? 0;
      const calcB = profitCalculations[b.id]?.netProfit ?? 0;
      return calcB - calcA;
    })[0];
  }, [mandis, profitCalculations]);

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  return (
    <section className={`${className}`}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff9933]/30 via-white/20 to-[#138808]/30 text-[#ffedd5] shadow-[0_16px_32px_-24px_rgba(255,153,51,0.6)]">
              <MapPin className="h-6 w-6 text-[#ffbf66]" />
            </div>
            <div>
              <h2 className="text-3xl font-semibold text-white">
                {t('mandi.comparison')}
              </h2>
              <p className="text-sm text-slate-400">
                Compare mandis around you to maximise today’s profit
              </p>
            </div>
          </div>
          {bestMandi && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#ff9933]/30 bg-slate-950/70 px-4 py-3 text-sm text-slate-200 shadow-[0_28px_60px_-34px_rgba(8,15,35,0.85)]">
              <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ff9933]/60 via-white/50 to-[#138808]/60 px-3 py-1 text-xs font-semibold text-[#132d28]">
                ⭐ Recommended today
              </span>
              <span className="font-semibold text-white">{bestMandi.name}</span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Navigation2 className="h-4 w-4" /> {bestMandi.distance} km
              </span>
              <span className="inline-flex items-center gap-1 text-[#74f7b0]">
                <TrendingUp className="h-4 w-4" /> {formatCurrency(profitCalculations[bestMandi.id]?.netProfit ?? 0)} net
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="h-4 w-4" /> {bestMandi.waitTime} min wait
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gradient-to-r from-[#ff9933] via-white to-[#138808] px-4 py-1 text-xs font-semibold uppercase tracking-wide text-[#0a1623] shadow-[0_12px_28px_-18px_rgba(255,153,51,0.6)]">
            {mandis.length} Markets
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-medium text-slate-300">
            Updated just now
          </span>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 justify-items-center gap-6 auto-rows-auto md:grid-cols-2 xl:grid-cols-3 xl:gap-8">
        {mandis.map((mandi) => {
          const profit = profitCalculations[mandi.id];
          return (
            <div key={mandi.id} className="flex h-full w-full justify-center">
              <MandiCard
                mandi={{ ...mandi, calc: profit }}
                onNavigate={onNavigate}
                className="h-full"
              />
            </div>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-[#ff9933]/25 bg-gradient-to-b from-[#120f21]/95 via-[#0b1324]/95 to-[#081021]/95 p-4 text-center text-slate-200 shadow-[0_24px_48px_-32px_rgba(8,15,35,0.8)]">
          <div className="text-2xl font-semibold text-[#ffbf66]">{mandis.length}</div>
          <div className="text-sm text-slate-400">Markets Available</div>
        </div>
        <div className="rounded-2xl border border-[#138808]/25 bg-gradient-to-b from-[#0d1f1d]/95 via-[#071c23]/95 to-[#051421]/95 p-4 text-center text-slate-200 shadow-[0_24px_48px_-32px_rgba(8,15,35,0.8)]">
          <div className="text-2xl font-semibold text-[#74f7b0]">
            {formatCurrency(Math.max(...Object.values(profitCalculations).map(p => p.netProfit)))}
          </div>
          <div className="text-sm text-slate-400">Best Profit</div>
        </div>
        <div className="rounded-2xl border border-white/15 bg-gradient-to-b from-[#10172a]/95 via-[#091325]/95 to-[#050d1c]/95 p-4 text-center text-slate-200 shadow-[0_24px_48px_-32px_rgba(8,15,35,0.8)]">
          <div className="text-2xl font-semibold text-[#e5ecff]">
            {Math.min(...mandis.map(m => m.distance))} km
          </div>
          <div className="text-sm text-slate-400">Nearest Market</div>
        </div>
        <div className="rounded-2xl border border-[#138808]/20 bg-gradient-to-b from-[#0d1f1d]/95 via-[#071c23]/95 to-[#051421]/95 p-4 text-center text-slate-200 shadow-[0_24px_48px_-32px_rgba(8,15,35,0.8)]">
          <div className="text-2xl font-semibold text-[#ffbf66]">
            ₹{Math.max(...mandis.map(m => m.currentPrice))}/kg
          </div>
          <div className="text-sm text-slate-400">Highest Price</div>
        </div>
      </div>
    </section>
  );
};

export default MandiComparisonGrid;