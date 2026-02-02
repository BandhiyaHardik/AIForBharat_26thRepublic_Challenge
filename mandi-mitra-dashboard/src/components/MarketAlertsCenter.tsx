import React from 'react';
import { BellRing, Filter, Search, X, AlertTriangle, Clock3, MapPin, ChevronRight } from 'lucide-react';
import type { MarketAlert } from '../types';
import { mockAlerts } from '../services/mockAlerts';
import { formatAlertTimestamp } from '../types/market';

const TYPE_STYLES: Record<MarketAlert['type'], string> = {
  price: 'border-blue-400/50 bg-blue-500/10 text-blue-200',
  crowd: 'border-purple-400/50 bg-purple-500/10 text-purple-200',
  weather: 'border-sky-400/50 bg-sky-500/10 text-sky-200',
  transport: 'border-orange-400/50 bg-orange-500/10 text-orange-200',
  general: 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200',
};

const PRIORITY_STYLES: Record<MarketAlert['priority'], string> = {
  high: 'border-red-400/60 bg-red-500/10 text-red-200',
  medium: 'border-amber-400/60 bg-amber-500/10 text-amber-200',
  low: 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200',
};

type PriorityFilter = 'all' | MarketAlert['priority'];

interface MarketAlertsCenterProps {
  open: boolean;
  onClose: () => void;
}

const MarketAlertsCenter: React.FC<MarketAlertsCenterProps> = ({ open, onClose }) => {
  const [alerts, setAlerts] = React.useState<MarketAlert[]>([]);
  const [priorityFilter, setPriorityFilter] = React.useState<PriorityFilter>('all');
  const [showActiveOnly, setShowActiveOnly] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setAlerts(mockAlerts);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [open, onClose]);

  const filteredAlerts = React.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return alerts
      .filter((alert) => {
        if (showActiveOnly && !alert.isActive) {
          return false;
        }
        if (priorityFilter !== 'all' && alert.priority !== priorityFilter) {
          return false;
        }
        if (!term) {
          return true;
        }
        const text = [
          alert.message,
          alert.mandiId,
          alert.metadata?.weatherCondition,
          alert.metadata?.crowdLevel,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return text.includes(term);
      })
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [alerts, priorityFilter, searchTerm, showActiveOnly]);

  if (!open) {
    return null;
  }

  const totalActive = alerts.filter((alert) => alert.isActive).length;
  const highPriorityCount = alerts.filter((alert) => alert.priority === 'high').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-orange-400/30 bg-slate-950/95 shadow-[0_40px_120px_-30px_rgba(255,128,0,0.35)]">
        <header className="flex items-start justify-between gap-4 border-b border-orange-400/10 bg-slate-950/90 px-8 py-6">
          <div>
            <div className="flex items-center gap-3 text-orange-200">
              <BellRing className="h-6 w-6" />
              <h2 className="text-2xl font-semibold">Market Alerts Center</h2>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              Tracking live mandi intelligence: {totalActive} active alerts · {highPriorityCount} high priority signals
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-700/70 bg-slate-900/70 p-2 text-slate-300 transition hover:border-orange-400/50 hover:text-orange-200"
            aria-label="Close alerts center"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="border-b border-slate-800/60 bg-slate-950/80 px-8 py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPriorityFilter('all')}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  priorityFilter === 'all'
                    ? 'border-orange-400 bg-orange-500/10 text-orange-200'
                    : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-orange-400/40 hover:text-orange-200'
                }`}
              >
                <Filter className="h-3.5 w-3.5" /> All alerts
              </button>
              {(['high', 'medium', 'low'] as MarketAlert['priority'][]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    priorityFilter === level
                      ? PRIORITY_STYLES[level]
                      : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-orange-400/40 hover:text-orange-200'
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowActiveOnly((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  showActiveOnly
                    ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-200'
                }`}
              >
                Live only
                <div className={`h-2.5 w-2.5 rounded-full ${showActiveOnly ? 'bg-emerald-300 shadow-[0_0_0.35rem_rgba(52,211,153,0.9)]' : 'bg-slate-500'}`} />
              </button>
            </div>

            <div className="relative w-full min-w-[220px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search alerts, mandis, routes..."
                className="w-full rounded-full border border-slate-800 bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-200 shadow-inner focus:border-orange-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {filteredAlerts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 rounded-3xl border border-slate-800/60 bg-slate-950/70 p-10 text-center text-slate-300">
              <AlertTriangle className="h-8 w-8 text-amber-300" />
              <p className="text-sm">No alerts match the current filters.</p>
              <button
                type="button"
                onClick={() => {
                  setPriorityFilter('all');
                  setShowActiveOnly(true);
                  setSearchTerm('');
                }}
                className="rounded-full border border-orange-400/50 bg-orange-500/10 px-4 py-1 text-xs text-orange-200"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <article
                  key={alert.id}
                  className="rounded-3xl border border-slate-800/60 bg-slate-950/70 p-5 shadow-[0_20px_40px_-30px_rgba(15,23,42,0.9)] transition hover:border-orange-400/40"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-1 items-start gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/10 text-2xl">
                        {alert.emoji}
                      </span>
                      <div className="space-y-2 text-sm text-slate-300">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-slate-200 ${TYPE_STYLES[alert.type]}`}>
                            {alert.type}
                          </span>
                          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.24em] ${PRIORITY_STYLES[alert.priority]}`}>
                            {alert.priority} priority
                          </span>
                          {alert.isActive ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-500/10 px-2 py-[2px] text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-emerald-200">
                              Live now
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_0.2rem_rgba(52,211,153,0.9)]" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/60 px-2 py-[2px] text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-slate-400">
                              Resolved
                            </span>
                          )}
                        </div>
                        <p className="text-base font-semibold text-slate-100">{alert.message}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3.5 w-3.5" />
                            {formatAlertTimestamp(alert.timestamp)}
                          </span>
                          {alert.mandiId && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {alert.mandiId.toUpperCase()} mandi
                            </span>
                          )}
                          {alert.metadata?.priceChange && (
                            <span className="inline-flex items-center gap-1 text-emerald-300">
                              +{alert.metadata.priceChange}% price shift
                            </span>
                          )}
                          {alert.metadata?.crowdLevel && (
                            <span className="inline-flex items-center gap-1 text-purple-200">
                              Crowd: {alert.metadata.crowdLevel}
                            </span>
                          )}
                          {alert.metadata?.weatherCondition && (
                            <span className="inline-flex items-center gap-1 text-sky-200">
                              {alert.metadata.weatherCondition}
                            </span>
                          )}
                          {alert.metadata?.expectedDuration && (
                            <span className="inline-flex items-center gap-1 text-orange-200">
                              Expect {alert.metadata.expectedDuration} min window
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex h-full flex-col items-end justify-between gap-3 text-xs text-slate-400">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs text-slate-200 transition hover:border-orange-400/50 hover:text-orange-200"
                      >
                        View mandi insights
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        className="rounded-full border border-slate-800 bg-slate-950/80 px-3 py-1 text-xs text-slate-400 transition hover:border-emerald-400/50 hover:text-emerald-200"
                      >
                        Mark as reviewed
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <footer className="border-t border-slate-800/60 bg-slate-950/85 px-8 py-5 text-xs text-slate-400">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Alerts refresh automatically every 60 seconds · Insights powered by AI for Bharat Digital Cooperative
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[0.7rem] uppercase tracking-[0.24em] text-slate-500">
              <span className="inline-flex items-center gap-1 text-emerald-300">
                • Live feeds
              </span>
              <span className="inline-flex items-center gap-1 text-orange-300">
                • Transport network
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                • Weather grid
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default MarketAlertsCenter;
