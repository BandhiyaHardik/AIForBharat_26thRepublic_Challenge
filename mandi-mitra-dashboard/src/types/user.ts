export const USER_ROLES = [
  'farmer',
  'field-manager',
  'logistics',
  'quality',
  'viewer',
  'admin',
] as const;

export type UserRole = typeof USER_ROLES[number];

export interface AdminUserSummary {
  id: string;
  farmerId: string | null;
  role: UserRole;
  email: string;
  phone: string | null;
  name: string;
  lastLogin: string | null;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserListResponse {
  success: boolean;
  timestamp: string;
  users: AdminUserSummary[];
  summary: {
    total: number;
    byRole: Record<UserRole, number>;
  };
  availableRoles: UserRole[];
}

export interface AdminRoleUpdateResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    role: UserRole;
    email: string;
    farmerId?: string | null;
  };
}

export interface AdminCreateUserRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  role?: Extract<UserRole, 'admin'>;
}

export interface AdminCreateUserResponse {
  success: boolean;
  message: string;
  user: AdminUserSummary;
}
