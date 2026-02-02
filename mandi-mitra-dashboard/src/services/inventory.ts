import type {
  InventoryFilters,
  InventoryFormInput,
  InventoryItem,
  InventoryListResponse,
  InventoryStatus,
  InventoryReadiness,
  InventoryHoldingSnapshot,
} from '../types';

interface InventoryListParams extends Partial<InventoryFilters> {
  limit?: number;
}

const buildQueryString = (params: InventoryListParams = {}) => {
  const searchParams = new URLSearchParams();

  if (params.status && params.status !== 'all') {
    searchParams.set('status', params.status);
  }

  if (params.search) {
    searchParams.set('search', params.search);
  }

  if (typeof params.limit === 'number') {
    searchParams.set('limit', String(params.limit));
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    let message = 'Inventory request failed';
    try {
      const error = await response.json();
      message = error?.message ?? message;
    } catch {
      // ignore JSON parse errors and use fallback message
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
};

export async function fetchInventory(params: InventoryListParams = {}): Promise<InventoryListResponse> {
  const response = await fetch(`/api/inventory${buildQueryString(params)}`, {
    credentials: 'include',
  });

  const data = await handleResponse<InventoryListResponse>(response);
  const readinessFallback: InventoryReadiness = {
    headline: 'Operational readiness pending',
    summary: [],
    updatedAt: new Date().toISOString(),
    totals: {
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
    },
  };

  const holdingsFallback: InventoryHoldingSnapshot[] = [];

  return {
    stats: data.stats ?? {
      totalLots: 0,
      totalQuantityKg: 0,
      reservedKg: 0,
      inTransitKg: 0,
      expiringSoon: 0,
    },
    items: Array.isArray(data.items) ? data.items : [],
    readiness: data.readiness ?? readinessFallback,
    holdings: Array.isArray(data.holdings) ? data.holdings : holdingsFallback,
  };
}

export async function createInventoryItem(payload: InventoryFormInput): Promise<InventoryItem> {
  const response = await fetch('/api/inventory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const data = await handleResponse<{ status: string; item: InventoryItem }>(response);
  return data.item;
}

export async function updateInventoryItem(inventoryId: string, payload: Partial<InventoryFormInput>): Promise<InventoryItem> {
  const response = await fetch(`/api/inventory/${inventoryId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const data = await handleResponse<{ status: string; item: InventoryItem }>(response);
  return data.item;
}

export async function adjustInventoryItem(inventoryId: string, deltaKg: number, reason?: string): Promise<InventoryItem> {
  const response = await fetch(`/api/inventory/${inventoryId}/adjust`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ deltaKg, reason }),
  });

  const data = await handleResponse<{ status: string; item: InventoryItem }>(response);
  return data.item;
}

export async function archiveInventoryItem(inventoryId: string): Promise<InventoryItem> {
  const response = await fetch(`/api/inventory/${inventoryId}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  const data = await handleResponse<{ status: string; item: InventoryItem }>(response);
  return data.item;
}

export async function updateInventoryStatus(inventoryId: string, status: InventoryStatus): Promise<InventoryItem> {
  return updateInventoryItem(inventoryId, { status });
}

export async function restoreInventoryItem(inventoryId: string, status?: InventoryStatus): Promise<InventoryItem> {
  const response = await fetch(`/api/inventory/${inventoryId}/restore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(status ? { status } : {}),
  });

  const data = await handleResponse<{ status: string; item: InventoryItem }>(response);
  return data.item;
}
