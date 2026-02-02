import React from 'react';
import {
  Package,
  Truck,
  ClipboardCheck,
  AlertTriangle,
  Layers,
  Warehouse,
  Plus,
  RefreshCcw,
  Archive,
  Search,
  Slash,
} from 'lucide-react';
import {
  fetchInventory,
  createInventoryItem,
  adjustInventoryItem,
  archiveInventoryItem,
  updateInventoryStatus,
  restoreInventoryItem,
} from '../services/inventory';
import type {
  InventoryFilters,
  InventoryFormInput,
  InventoryItem,
  InventoryStats,
  InventoryStatus,
  InventoryCondition,
  InventoryUnit,
  InventoryReadiness,
  InventoryHoldingSnapshot,
} from '../types';

const statusBadges: Record<InventoryStatus, string> = {
  stored: 'bg-slate-800 text-slate-200 border-slate-700',
  reserved: 'bg-amber-500/10 text-amber-200 border-amber-400/40',
  'in-transit': 'bg-sky-500/10 text-sky-200 border-sky-400/40',
  sold: 'bg-emerald-500/10 text-emerald-200 border-emerald-400/40',
  archived: 'bg-slate-700/40 text-slate-300 border-slate-600/60',
};

const statusLabels: Record<InventoryStatus, string> = {
  stored: 'Ready in storage',
  reserved: 'Reserved lot',
  'in-transit': 'In transit',
  sold: 'Sold',
  archived: 'Archived',
};

const statusFilterOptions: Array<{ value: InventoryFilters['status']; label: string }> = [
  { value: 'all', label: 'All lots' },
  { value: 'stored', label: 'Stored' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'in-transit', label: 'In transit' },
  { value: 'sold', label: 'Sold' },
  { value: 'archived', label: 'Archived' },
];

const units: InventoryUnit[] = ['kg', 'quintal', 'tonne'];
const conditions: InventoryCondition[] = ['fresh', 'cooled', 'dry', 'processing'];

const numberFormatter = new Intl.NumberFormat('en-IN');
const kgFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});
const formatKgValue = (value: number) => `${kgFormatter.format(Number.isFinite(value) ? value : 0)} kg`;
const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

const defaultFormState = {
  crop: '',
  variety: '',
  grade: '',
  quantityKg: '100',
  unit: 'kg' as InventoryUnit,
  status: 'stored' as InventoryStatus,
  condition: 'fresh' as InventoryCondition,
  storageLocation: '',
  minPricePerKg: '',
  targetPricePerKg: '',
  harvestDate: '',
  expiresAt: '',
  notes: '',
  tags: '',
};

type InventoryFormState = typeof defaultFormState;

const toNumber = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const formatTags = (value: string) =>
  value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

interface InventoryDashboardState {
  items: InventoryItem[];
  stats: InventoryStats | null;
  readiness: InventoryReadiness | null;
  holdings: InventoryHoldingSnapshot[];
  loading: boolean;
  error: string | null;
}

const InventoryDashboard: React.FC = () => {
  const [farmerAccount, setFarmerAccount] = React.useState<string>('f001');

  React.useEffect(() => {
    const identity = window.mandiIdentity;
    if (!identity) {
      return;
    }

    try {
      const local = identity.readLocal?.();
      if (local?.account) {
        setFarmerAccount(local.account);
        return;
      }
    } catch {
      // ignore failures reading identity
    }

    const refreshPromise = identity.refresh?.();
    if (refreshPromise) {
      refreshPromise
        .then((session) => {
          if (session?.account) {
            setFarmerAccount(session.account);
          }
        })
        .catch(() => undefined);
    }
  }, []);
  const [filters, setFilters] = React.useState<InventoryFilters>({ status: 'all', search: '' });
  const [searchInput, setSearchInput] = React.useState('');
  const [state, setState] = React.useState<InventoryDashboardState>({
    items: [],
    stats: null,
    readiness: null,
    holdings: [],
    loading: true,
    error: null,
  });
  const [formState, setFormState] = React.useState<InventoryFormState>(defaultFormState);
  const [formOpen, setFormOpen] = React.useState(false);
  const [formSubmitting, setFormSubmitting] = React.useState(false);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const loadInventory = React.useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await fetchInventory({ ...filters, limit: 200 });
      setState({
        items: response.items,
        stats: response.stats,
        readiness: response.readiness,
        holdings: response.holdings ?? [],
        loading: false,
        error: null,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Unable to load inventory',
      }));
    }
  }, [filters]);

  React.useEffect(() => {
    loadInventory();
  }, [loadInventory, refreshKey]);

  const refresh = React.useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput.trim() }));
  };

  const handleCreateSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormSubmitting(true);
    try {
      const payload: InventoryFormInput = {
        crop: formState.crop.trim(),
        variety: formState.variety?.trim() || undefined,
        grade: formState.grade?.trim() || undefined,
        quantityKg: Number(formState.quantityKg) || 0,
        unit: formState.unit,
        status: formState.status,
        condition: formState.condition,
        storageLocation: formState.storageLocation?.trim() || undefined,
        minPricePerKg: toNumber(formState.minPricePerKg),
        targetPricePerKg: toNumber(formState.targetPricePerKg),
        harvestDate: formState.harvestDate || undefined,
        expiresAt: formState.expiresAt || undefined,
        notes: formState.notes?.trim() || undefined,
        tags: formatTags(formState.tags),
      };

      if (!payload.crop || !payload.quantityKg) {
        throw new Error('Please provide crop name and quantity');
      }

      await createInventoryItem(payload);
      setFormState(defaultFormState);
      setFormOpen(false);
      refresh();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unable to save inventory lot',
      }));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleStatusChange = async (inventoryId: string, status: InventoryStatus) => {
    try {
      await updateInventoryStatus(inventoryId, status);
      refresh();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unable to update status',
      }));
    }
  };

  const handleAdjustQuantity = async (inventoryId: string) => {
    const input = window.prompt('Adjust quantity in kilograms (negative to reduce):');
    if (!input) {
      return;
    }

    const delta = Number(input);
    if (!Number.isFinite(delta) || delta === 0) {
      window.alert('Enter a non-zero numeric adjustment');
      return;
    }

    try {
      await adjustInventoryItem(inventoryId, delta);
      refresh();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unable to adjust quantity',
      }));
    }
  };

  const handleArchive = async (inventoryId: string) => {
    const confirmed = window.confirm('Archive this inventory lot? This hides it from active views.');
    if (!confirmed) {
      return;
    }

    try {
      await archiveInventoryItem(inventoryId);
      refresh();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unable to archive lot',
      }));
    }
  };

  const handleRestore = async (inventoryId: string) => {
    try {
      await restoreInventoryItem(inventoryId);
      refresh();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unable to restore lot',
      }));
    }
  };

  const renderStats = (stats: InventoryStats) => (
    <div className="grid gap-4 md:grid-cols-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow">
        <div className="flex items-center justify-between text-slate-400">
          <span>Total lots</span>
          <Package className="h-5 w-5 text-orange-300" />
        </div>
        <p className="mt-3 text-2xl font-semibold text-orange-200">{numberFormatter.format(stats.totalLots)}</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow">
        <div className="flex items-center justify-between text-slate-400">
          <span>Total stock</span>
          <Warehouse className="h-5 w-5 text-emerald-300" />
        </div>
        <p className="mt-3 text-2xl font-semibold text-emerald-200">{numberFormatter.format(stats.totalQuantityKg)} kg</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow">
        <div className="flex items-center justify-between text-slate-400">
          <span>Reserved</span>
          <ClipboardCheck className="h-5 w-5 text-amber-300" />
        </div>
        <p className="mt-3 text-2xl font-semibold text-amber-200">{numberFormatter.format(stats.reservedKg)} kg</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow">
        <div className="flex items-center justify-between text-slate-400">
          <span>In transit</span>
          <Truck className="h-5 w-5 text-sky-300" />
        </div>
        <p className="mt-3 text-2xl font-semibold text-sky-200">{numberFormatter.format(stats.inTransitKg)} kg</p>
        <p className="mt-2 text-xs text-slate-500">Expiring soon: {stats.expiringSoon}</p>
      </div>
    </div>
  );

  const renderReadinessBadges = (totals: InventoryReadiness['totals']) => {
    const badgeConfig = [
      {
        label: 'Reserved',
        quantity: totals.reservedQuantityKg,
        lots: totals.reservedLots,
        borderClass: 'border-amber-400/40 bg-amber-500/10',
        valueClass: 'text-amber-200',
      },
      {
        label: 'In transit',
        quantity: totals.inTransitQuantityKg,
        lots: totals.inTransitLots,
        borderClass: 'border-sky-400/40 bg-sky-500/10',
        valueClass: 'text-sky-200',
      },
      {
        label: 'Stored',
        quantity: totals.storedQuantityKg,
        lots: totals.storedLots,
        borderClass: 'border-slate-700 bg-slate-900/70',
        valueClass: 'text-slate-200',
      },
      {
        label: 'Sold',
        quantity: totals.soldQuantityKg,
        lots: totals.soldLots,
        borderClass: 'border-emerald-400/40 bg-emerald-500/10',
        valueClass: 'text-emerald-200',
      },
    ];

    return (
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {badgeConfig.map((badge) => (
          <div
            key={badge.label}
            className={`rounded-2xl border px-4 py-3 transition ${badge.borderClass}`}
          >
            <p className="text-xs uppercase tracking-wide text-slate-400">{badge.label}</p>
            <p className={`text-lg font-semibold ${badge.valueClass}`}>{formatKgValue(badge.quantity)}</p>
            <p className="text-[0.7rem] text-slate-500">{badge.lots} lots</p>
          </div>
        ))}
      </div>
    );
  };

  const renderStatusFilters = () => (
    <div className="flex flex-wrap items-center gap-2">
      {statusFilterOptions.map((option) => {
        const isActive = filters.status === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, status: option.value }))}
            className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition ${
              isActive
                ? 'border-orange-400 bg-orange-500/10 text-orange-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-orange-400/40 hover:text-orange-200'
            }`}
          >
            {option.value === 'in-transit' ? <Truck className="h-4 w-4" /> : option.value === 'reserved' ? <ClipboardCheck className="h-4 w-4" /> : option.value === 'archived' ? <Archive className="h-4 w-4" /> : option.value === 'sold' ? <Slash className="h-4 w-4" /> : <Package className="h-4 w-4" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );

  const renderTable = () => (
    <div className="mt-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/80">
      <table className="min-w-full divide-y divide-slate-800">
        <thead className="bg-slate-900/90 text-left text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-6 py-4">Lot</th>
            <th className="px-6 py-4">Quantity</th>
            <th className="px-6 py-4">Pricing</th>
            <th className="px-6 py-4">Lifecycle</th>
            <th className="px-6 py-4">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-900 text-sm text-slate-200">
          {state.items.map((item) => (
            <tr key={item._id} className="hover:bg-slate-900/60">
              <td className="px-6 py-4">
                <div className="text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-orange-300">
                  {item.fid}
                </div>
                <div className="font-semibold text-slate-100">{item.crop}</div>
                <div className="text-xs text-slate-400">
                  {[item.variety, item.grade].filter(Boolean).join(' · ') || 'Standard lot'}
                </div>
                {item.tags && item.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-slate-800/80 px-2 py-0.5 text-[0.65rem] text-slate-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </td>
              <td className="px-6 py-4 align-top">
                <p>{numberFormatter.format(item.quantityKg)} {item.unit}</p>
                {item.storageLocation && (
                  <p className="text-xs text-slate-400">{item.storageLocation}</p>
                )}
              </td>
              <td className="px-6 py-4 align-top">
                <p className="text-sm text-emerald-200">
                  Min ₹{item.minPricePerKg ?? '--'} /kg
                </p>
                <p className="text-xs text-slate-400">
                  Target ₹{item.targetPricePerKg ?? '--'} /kg
                </p>
              </td>
              <td className="px-6 py-4 align-top">
                <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${statusBadges[item.status]}`}>
                  <Layers className="h-4 w-4" />
                  {statusLabels[item.status]}
                </span>
                <div className="mt-2 text-xs text-slate-500 space-y-1">
                  {item.harvestDate && <p>Harvested {dateFormatter.format(new Date(item.harvestDate))}</p>}
                  {item.expiresAt && <p className="text-amber-300">Use by {dateFormatter.format(new Date(item.expiresAt))}</p>}
                  <p>Updated {dateFormatter.format(new Date(item.updatedAt))}</p>
                </div>
              </td>
              <td className="px-6 py-4 align-top">
                <div className="flex flex-wrap gap-2">
                  {item.status !== 'reserved' && item.status !== 'sold' && item.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(item._id, 'reserved')}
                      className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs text-amber-200 hover:border-amber-300"
                    >
                      Reserve
                    </button>
                  )}
                  {item.status !== 'in-transit' && item.status !== 'sold' && item.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(item._id, 'in-transit')}
                      className="rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs text-sky-200 hover:border-sky-300"
                    >
                      Dispatch
                    </button>
                  )}
                  {item.status !== 'sold' && item.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(item._id, 'sold')}
                      className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200 hover:border-emerald-300"
                    >
                      Mark sold
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleAdjustQuantity(item._id)}
                    className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs text-slate-200 hover:border-orange-400/40"
                  >
                    Adjust qty
                  </button>
                  {item.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleArchive(item._id)}
                      className="rounded-full border border-slate-700 bg-slate-900/60 px-3 py-1 text-xs text-slate-300 hover:border-red-400/40 hover:text-red-200"
                    >
                      Archive
                    </button>
                  )}
                  {item.status === 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleRestore(item._id)}
                      className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200 hover:border-emerald-300"
                    >
                      Restore
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {state.items.length === 0 && !state.loading && (
            <tr>
              <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                <div className="flex flex-col items-center gap-3">
                  <AlertTriangle className="h-6 w-6 text-amber-300" />
                  <p>No inventory lots match your filters.</p>
                  <button
                    type="button"
                    onClick={() => setFilters({ status: 'all', search: '' })}
                    className="rounded-full border border-orange-400/50 bg-orange-500/10 px-4 py-1 text-xs text-orange-200"
                  >
                    Reset filters
                  </button>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderOperationalReadiness = () => {
    if (!state.readiness) {
      if (state.loading) {
        return (
          <div className="grid gap-4 lg:grid-cols-[2fr,1fr]">
            <div className="h-64 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/70" />
            <div className="h-64 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60" />
          </div>
        );
      }
      return null;
    }

    const updatedAt = new Date(state.readiness.updatedAt);
    const topHoldings = state.holdings.slice(0, 4);

    return (
      <section className="grid gap-4 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 shadow">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-500">Operational readiness</p>
              <h3 className="text-xl font-semibold text-orange-200">{state.readiness.headline}</h3>
            </div>
            <span className="text-xs text-slate-500">
              Updated {dateFormatter.format(updatedAt)}
            </span>
          </div>

          {renderReadinessBadges(state.readiness.totals)}

          {state.readiness.summary.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              {state.readiness.summary.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2 rounded-2xl bg-slate-900/60 px-3 py-2"
                >
                  <ClipboardCheck className="mt-[2px] h-4 w-4 flex-shrink-0 text-orange-300" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-sm text-slate-500">
              No readiness insights available yet.
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-6 shadow">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-500">Top holdings</p>
          <h4 className="mt-1 text-lg font-semibold text-slate-100">Crop focus</h4>
          <ul className="mt-4 space-y-3">
            {topHoldings.map((holding) => (
              <li
                key={holding.crop}
                className="flex items-center justify-between rounded-2xl bg-slate-900/50 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-slate-100">{holding.crop}</p>
                  <p className="text-xs text-slate-500">
                    Updated {dateFormatter.format(new Date(holding.lastUpdated))}
                  </p>
                </div>
                <span className="text-sm font-semibold text-orange-200">
                  {formatKgValue(holding.quantityKg)}
                </span>
              </li>
            ))}
            {topHoldings.length === 0 && (
              <li className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center text-sm text-slate-500">
                No active holdings captured yet.
              </li>
            )}
          </ul>
        </div>
      </section>
    );
  };

  return (
    <section id="inventory-dashboard" className="space-y-6" aria-labelledby="inventory-dashboard-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Live inventory</p>
          <h2 id="inventory-dashboard-heading" className="text-2xl font-semibold text-orange-200">
            Inventory control tower
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Track lots, manage dispatch readiness, and keep pricing aligned with real-time market intelligence.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <div className="text-xs text-slate-400">Farmer ID</div>
          <div className="rounded-full border px-3 py-1 text-sm font-semibold bg-slate-900 text-slate-100">{farmerAccount}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refresh()}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm text-slate-200 hover:border-orange-400/50"
          >
            <RefreshCcw className="h-4 w-4" /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setFormOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full border border-orange-400 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-200 hover:border-orange-300"
          >
            <Plus className="h-4 w-4" /> New lot
          </button>
        </div>
      </div>

      {state.stats ? renderStats(state.stats) : state.loading && (
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/80" />
          ))}
        </div>
      )}

      {renderOperationalReadiness()}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <form className="flex flex-wrap items-center gap-3" onSubmit={handleSearchSubmit}>
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="w-full rounded-full border border-slate-700 bg-slate-950/60 py-2 pl-9 pr-3 text-sm text-slate-200 shadow-inner focus:border-orange-400 focus:outline-none"
              placeholder="Search crop, variety, or tags"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {renderStatusFilters()}
          </div>
        </form>
      </div>

      {formOpen && (
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Add new inventory lot</h3>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleCreateSubmit}>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Crop name
              <input
                required
                value={formState.crop}
                onChange={(event) => setFormState((prev) => ({ ...prev, crop: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                placeholder="Eg. Potatoes"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Variety
              <input
                value={formState.variety}
                onChange={(event) => setFormState((prev) => ({ ...prev, variety: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                placeholder="Eg. Jyoti"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Grade
              <input
                value={formState.grade}
                onChange={(event) => setFormState((prev) => ({ ...prev, grade: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                placeholder="Eg. A"
              />
            </label>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <label className="flex flex-col gap-1 text-sm text-slate-200">
                Quantity (kg)
                <input
                  required
                  type="number"
                  min="0"
                  value={formState.quantityKg}
                  onChange={(event) => setFormState((prev) => ({ ...prev, quantityKg: event.target.value }))}
                  className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-slate-200">
                Unit
                <select
                  value={formState.unit}
                  onChange={(event) => setFormState((prev) => ({ ...prev, unit: event.target.value as InventoryUnit }))}
                  className="rounded-xl border border-slate-700 bg-slate-900/50 px-2 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Status
              <select
                value={formState.status}
                onChange={(event) => setFormState((prev) => ({ ...prev, status: event.target.value as InventoryStatus }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
              >
                {statusFilterOptions
                  .filter((option) => option.value !== 'all')
                  .map((option) => (
                    <option key={option.value} value={option.value}>
                      {statusLabels[option.value as InventoryStatus]}
                    </option>
                  ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Condition
              <select
                value={formState.condition}
                onChange={(event) => setFormState((prev) => ({ ...prev, condition: event.target.value as InventoryCondition }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
              >
                {conditions.map((condition) => (
                  <option key={condition} value={condition}>{condition}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Storage location
              <input
                value={formState.storageLocation}
                onChange={(event) => setFormState((prev) => ({ ...prev, storageLocation: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                placeholder="Warehouse, rack, bay..."
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm text-slate-200">
                Min price/kg (₹)
                <input
                  type="number"
                  min="0"
                  value={formState.minPricePerKg}
                  onChange={(event) => setFormState((prev) => ({ ...prev, minPricePerKg: event.target.value }))}
                  className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-slate-200">
                Target price/kg (₹)
                <input
                  type="number"
                  min="0"
                  value={formState.targetPricePerKg}
                  onChange={(event) => setFormState((prev) => ({ ...prev, targetPricePerKg: event.target.value }))}
                  className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Harvest date
              <input
                type="date"
                value={formState.harvestDate}
                onChange={(event) => setFormState((prev) => ({ ...prev, harvestDate: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-200">
              Use by date
              <input
                type="date"
                value={formState.expiresAt}
                onChange={(event) => setFormState((prev) => ({ ...prev, expiresAt: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-1 text-sm text-slate-200">
              Notes
              <textarea
                value={formState.notes}
                onChange={(event) => setFormState((prev) => ({ ...prev, notes: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                rows={2}
                placeholder="Quality flags, transporter instructions, storage prep..."
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-1 text-sm text-slate-200">
              Tags (comma separated)
              <input
                value={formState.tags}
                onChange={(event) => setFormState((prev) => ({ ...prev, tags: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-slate-100 focus:border-orange-400 focus:outline-none"
                placeholder="priority, organic, export-ready"
              />
            </label>
            <div className="md:col-span-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setFormState(defaultFormState);
                  setFormOpen(false);
                }}
                className="rounded-full border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 hover:border-slate-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formSubmitting}
                className="rounded-full border border-orange-400 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-200 hover:border-orange-300 disabled:opacity-60"
              >
                {formSubmitting ? 'Saving...' : 'Save lot'}
              </button>
            </div>
          </form>
        </div>
      )}

      {state.error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.loading && !state.stats ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-10 text-center text-sm text-slate-400">
          Loading inventory...
        </div>
      ) : (
        renderTable()
      )}
    </section>
  );
};

export default InventoryDashboard;
