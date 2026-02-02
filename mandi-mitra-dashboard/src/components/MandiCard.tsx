import React from 'react';
import type { MandiData } from '../types/mandi';
import { formatCurrency, formatPercentage } from '../types/profit';
import type { ProfitCalculation } from '../types/profit';
import { Award, Navigation, MapPin, Clock, GaugeCircle, Users, IndianRupee } from 'lucide-react';

interface Props {
  mandi: MandiData & { calc?: ProfitCalculation };
  onNavigate?: (mandiId: string) => void;
  className?: string;
}

const demandLabels: Record<MandiData['demandLevel'], { label: string; badge: string }> = {
  high: {
    label: 'High Demand',
    badge: 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
  },
  medium: {
    label: 'Stable',
    badge: 'border border-amber-400/40 bg-amber-400/15 text-amber-200'
  },
  low: {
    label: 'Slow Market',
    badge: 'border border-rose-500/40 bg-rose-500/15 text-rose-200'
  }
};

const getPriceTrendCopy = (mandi: MandiData) => {
  switch (mandi.priceChange) {
    case 'up':
      return {
        tone: 'text-emerald-200',
        chip: 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200',
        icon: '↗',
        text: '+8% today'
      };
    case 'down':
      return {
        tone: 'text-rose-200',
        chip: 'border border-rose-500/40 bg-rose-500/15 text-rose-200',
        icon: '↘',
        text: '-3% today'
      };
    default:
      return {
        tone: 'text-slate-200',
        chip: 'border border-slate-500/30 bg-slate-500/15 text-slate-300',
        icon: '→',
        text: 'Stable today'
      };
  }
};

const MandiCard: React.FC<Props> = ({ mandi, onNavigate, className = '' }) => {
  const demand = demandLabels[mandi.demandLevel];
  const priceTrend = getPriceTrendCopy(mandi);
  const calculation = mandi.calc;

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-[30px] border border-[#ff9933]/35 bg-[#040b1a] text-slate-100 shadow-[0_50px_120px_-50px_rgba(8,15,35,0.9)] ring-1 ring-[#ff9933]/25 ring-offset-[3px] ring-offset-[#040b1a] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_60px_140px_-55px_rgba(8,15,35,0.95)] xl:max-w-[520px] ${className}`}
    >
      {/* Outer glow */}
      <div className="pointer-events-none absolute inset-0 rounded-[30px] border border-[#ff9933]/45" />
      <div className="pointer-events-none absolute inset-[2px] rounded-[28px] bg-gradient-to-b from-[#081029]/96 via-[#050d20]/96 to-[#02060f]/98" />

      {/* Subtle tricolour glow */}
      <div className="pointer-events-none absolute -inset-16 bg-[radial-gradient(circle_at_top,_rgba(255,153,51,0.18),transparent_55%),radial-gradient(circle_at_center,_rgba(255,255,255,0.08),transparent_45%),radial-gradient(circle_at_bottom,_rgba(19,136,8,0.18),transparent_55%)]" />

      <div className="relative flex flex-1 flex-col gap-6 p-6 sm:p-7">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
              <MapPin className="h-4 w-4 text-[#138808]" />
              <span>{mandi.location?.address ?? 'Ahmedabad Region'}</span>
            </div>
            <h3 className="mt-3 text-[1.9rem] font-semibold leading-tight text-white">
              {mandi.name}
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className={`rounded-full px-3 py-1 uppercase tracking-wide ${demand.badge}`}>
                {demand.label}
              </span>
              {mandi.operatingHours?.isOpen ? (
                <span className="rounded-full border border-[#138808]/40 bg-[#138808]/15 px-3 py-1 text-[#c6ffdb]">
                  ⏱ Open • {mandi.operatingHours.open} – {mandi.operatingHours.close}
                </span>
              ) : (
                <span className="rounded-full border border-rose-500/30 bg-rose-600/15 px-3 py-1 text-rose-200">
                  Closed Now
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end text-right">
            <div className="rounded-xl bg-gradient-to-r from-[#ff9933]/65 via-white/60 to-[#138808]/65 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-[#10233c] shadow-[0_8px_24px_-16px_rgba(255,153,51,0.7)]">
              AI Recommendation
            </div>
            <div className="mt-4 flex items-center gap-1 text-4xl font-semibold text-[#ffbf66]">
              ₹{mandi.currentPrice}
              <span className="text-base font-semibold text-slate-400">/kg</span>
            </div>
            <div className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${priceTrend.chip}`}>
              <span>{priceTrend.icon}</span>
              <span>{priceTrend.text}</span>
            </div>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-4 text-sm text-slate-200">
          <div className="rounded-2xl border border-slate-800 bg-[#071020]/90 p-4 shadow-[inset_0_0_30px_rgba(5,12,25,0.8)]">
            <dt className="flex items-center gap-2 text-slate-500">
              <Clock className="h-4 w-4 text-[#ff9933]" /> Travel Time
            </dt>
            <dd className="mt-2 text-lg font-semibold text-slate-100">{mandi.travelTime} mins</dd>
            <span className="text-xs text-slate-500">Traffic: Light</span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#071020]/90 p-4 shadow-[inset_0_0_30px_rgba(5,12,25,0.8)]">
            <dt className="flex items-center gap-2 text-slate-500">
              <Navigation className="h-4 w-4 text-[#ffffff]" /> Distance
            </dt>
            <dd className="mt-2 text-lg font-semibold text-slate-100">{mandi.distance} km</dd>
            <span className="text-xs text-slate-500">Fuel cost ₹{mandi.distance * 16}</span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#071020]/90 p-4 shadow-[inset_0_0_30px_rgba(5,12,25,0.8)]">
            <dt className="flex items-center gap-2 text-slate-500">
              <GaugeCircle className="h-4 w-4 text-[#ff9933]" /> AI Score
            </dt>
              <dd className="mt-2 text-lg font-semibold text-slate-100">
                {typeof mandi.aiScore === 'number' ? `${mandi.aiScore}%` : '—'}
              </dd>
            <span className="text-xs text-slate-500">Confidence level</span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#071020]/90 p-4 shadow-[inset_0_0_30px_rgba(5,12,25,0.8)]">
            <dt className="flex items-center gap-2 text-slate-500">
              <Users className="h-4 w-4 text-[#138808]" /> Buyers Active
            </dt>
            <dd className="mt-2 text-lg font-semibold text-slate-100">{mandi.buyerCount}</dd>
            <span className="text-xs text-slate-500">Waiting time {mandi.waitTime} mins</span>
          </div>
        </dl>

        {calculation && (
          <section className="rounded-3xl border border-[#138808]/35 bg-gradient-to-br from-[#0b1f1d] via-[#061526] to-[#0b1324] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c6ffdb]">
                  Net Profit after Costs
                </p>
                <p className="mt-2 text-3xl font-semibold text-[#74f7b0]">
                  {formatCurrency(calculation.netProfit)}
                </p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#c6ffdb]">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#138808]/35 bg-[#138808]/20 px-2 py-1">💹 Margin {formatPercentage(calculation.profitMargin)}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#138808]/35 bg-[#138808]/20 px-2 py-1">📈 ROI {formatPercentage(calculation.roi)}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#138808]/35 bg-[#138808]/20 px-2 py-1">⛽ Fuel ₹{calculation.costs.fuel.toFixed(0)}</span>
                </div>
              </div>
              {mandi.isBestChoice && (
                <div className="flex flex-col items-center gap-2 text-center">
                  <Award className="h-11 w-11 text-[#ffdd99]" />
                  <span className="rounded-full border border-[#ffb347]/40 bg-[#ff9933]/30 px-3 py-1 text-xs font-semibold text-[#ffeecc]">
                    Best Choice Today
                  </span>
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-[#071020]/95 px-4 py-3 text-sm shadow-inner">
            <IndianRupee className="h-4 w-4 text-[#ff9933]" />
            <div>
              <p className="text-sm font-semibold text-slate-100">₹{(mandi.currentPrice * 500).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Estimated revenue on 500kg load</p>
            </div>
          </div>

          <button
            onClick={() => (onNavigate ? onNavigate(mandi.id) : alert(`Navigate to ${mandi.name}`))}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff9933] via-[#fffbf0] to-[#138808] px-6 py-3 text-sm font-semibold text-[#052012] shadow-[0_18px_42px_-22px_rgba(255,153,51,0.75)] transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-22px_rgba(19,136,8,0.6)] sm:w-auto"
          >
            <Navigation className="h-4 w-4" /> Navigate to Deal
          </button>
        </footer>
      </div>
    </div>
  );
};

export default MandiCard;
