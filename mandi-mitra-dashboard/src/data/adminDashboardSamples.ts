import type { AdminUserSummary, AdminUserListResponse, UserRole } from '../types';

// Static dataset to help designers and testers preview the admin dashboard before the API is wired.
const now = new Date();

const iso = (offsetMs = 0) => new Date(now.getTime() - offsetMs).toISOString();

export const ADMIN_SAMPLE_USERS: AdminUserSummary[] = [
  {
    id: 'u-admin-001',
    farmerId: null,
    role: 'admin',
    email: 'neha.ops@mandi-mitra.in',
    phone: '+91-98765-43210',
    name: 'Neha Patel',
    lastLogin: iso(),
    status: 'active',
    createdAt: iso(1000 * 60 * 60 * 24 * 28),
    updatedAt: iso(),
  },
  {
    id: 'u-farmer-021',
    farmerId: 'f021',
    role: 'farmer',
    email: 'mohan.kheda@mandi-mitra.in',
    phone: '+91-91234-56780',
    name: 'Mohanbhai Kheda',
    lastLogin: iso(1000 * 60 * 40),
    status: 'active',
    createdAt: iso(1000 * 60 * 60 * 24 * 40),
    updatedAt: iso(1000 * 60 * 35),
  },
  {
    id: 'u-quality-003',
    farmerId: 'f045',
    role: 'quality',
    email: 'asha.quality@mandi-mitra.in',
    phone: '+91-99888-77665',
    name: 'Asha Desai',
    lastLogin: null,
    status: 'inactive',
    createdAt: iso(1000 * 60 * 60 * 24 * 58),
    updatedAt: iso(1000 * 60 * 60 * 24 * 2),
  },
  {
    id: 'u-logistics-014',
    farmerId: 'f078',
    role: 'logistics',
    email: 'sagar.transport@mandi-mitra.in',
    phone: '+91-90001-22334',
    name: 'Sagar Makwana',
    lastLogin: iso(1000 * 60 * 15),
    status: 'active',
    createdAt: iso(1000 * 60 * 60 * 24 * 7),
    updatedAt: iso(1000 * 60 * 10),
  },
  {
    id: 'u-field-102',
    farmerId: 'f099',
    role: 'field-manager',
    email: 'leela.field@mandi-mitra.in',
    phone: '+91-95566-44332',
    name: 'Leela Chauhan',
    lastLogin: iso(1000 * 60 * 60 * 5),
    status: 'active',
    createdAt: iso(1000 * 60 * 60 * 24 * 14),
    updatedAt: iso(1000 * 60 * 60 * 3),
  },
];

export const ADMIN_SAMPLE_ROLE_SUMMARY: Record<UserRole, number> = {
  admin: 1,
  farmer: 1,
  'field-manager': 1,
  logistics: 1,
  quality: 1,
  viewer: 0,
};

export const ADMIN_SAMPLE_RESPONSE: AdminUserListResponse = {
  success: true,
  timestamp: now.toISOString(),
  users: ADMIN_SAMPLE_USERS,
  summary: {
    total: ADMIN_SAMPLE_USERS.length,
    byRole: ADMIN_SAMPLE_ROLE_SUMMARY,
  },
  availableRoles: ['farmer', 'field-manager', 'logistics', 'quality', 'viewer', 'admin'],
};
