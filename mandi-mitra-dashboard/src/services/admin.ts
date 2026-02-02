import type {
  AdminRoleUpdateResponse,
  AdminUserListResponse,
  AdminCreateUserRequest,
  AdminCreateUserResponse,
  UserRole,
} from '../types';

const BASE_URL = '/api/admin';

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    let message = 'Request failed';
    try {
      const payload = await response.json();
      message = payload?.message ?? payload?.error?.message ?? message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
};

export interface AdminUsersQuery {
  search?: string;
  role?: UserRole | 'all';
  limit?: number;
}

export const adminService = {
  async listUsers(query: AdminUsersQuery = {}): Promise<AdminUserListResponse> {
    const params = new URLSearchParams();
    if (query.search) params.set('search', query.search);
    if (query.role) params.set('role', query.role);
    if (query.limit) params.set('limit', String(query.limit));

    const response = await fetch(`${BASE_URL}/users?${params.toString()}`, {
      credentials: 'include',
      cache: 'no-store',
    });
    return handleResponse<AdminUserListResponse>(response);
  },

  async updateUserRole(userId: string, role: UserRole): Promise<AdminRoleUpdateResponse> {
    const response = await fetch(`${BASE_URL}/users/${userId}/role`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role }),
    });
    return handleResponse<AdminRoleUpdateResponse>(response);
  },

  async createAdmin(payload: AdminCreateUserRequest): Promise<AdminCreateUserResponse> {
    const response = await fetch(`${BASE_URL}/users`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...payload, role: 'admin' }),
    });
    return handleResponse<AdminCreateUserResponse>(response);
  },
};

export default adminService;
