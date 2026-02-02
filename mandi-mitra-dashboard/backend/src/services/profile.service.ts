import { FarmerProfile } from '../models/FarmerProfile.js';
import { User } from '../models/User.js';
import {
  loadInventoryMetricsForUser,
  type InventoryReadinessSnapshot,
  type InventoryHoldingSnapshot,
} from './inventory-metrics.service.js';

export interface ProfileViewModel {
  name: string;
  initials?: string;
  location: string;
  tags: string[];
  contact: string[];
  operations: string[];
  insights: string[];
  goals: string[];
  photoUrl: string | null;
  revenue: number;
  rating: number;
  aiReliability: number | string;
  onTimePerformance: number | string;
  activeContracts: number;
  updatedAt: string;
  inventoryReadiness: InventoryReadinessSnapshot;
  holdings: InventoryHoldingSnapshot[];
}

export interface UpdateProfileInput {
  name?: string;
  location?: string;
  tags?: string[];
  contact?: string[];
  operations?: string[];
}

const buildInitials = (name: string | undefined | null): string | undefined => {
  if (!name) {
    return undefined;
  }

  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .join('')
    .slice(0, 2) || undefined;
};

const deriveNameFromMap = (nameMap: Map<string, string> | Record<string, string>, fallback?: string): string => {
  if (nameMap instanceof Map) {
    const preferred = nameMap.get('en') ?? nameMap.values().next().value;
    return (preferred ?? fallback ?? '').toString() || fallback || 'Farmer';
  }

  const entries = Object.entries(nameMap ?? {});
  const preferred = nameMap?.en ?? entries[0]?.[1];
  return preferred ?? fallback ?? 'Farmer';
};

export async function getProfileView(userId: string): Promise<ProfileViewModel> {
  const [user, profile] = await Promise.all([
    User.findById(userId).lean(),
    FarmerProfile.findOne({ user: userId }).lean(),
  ]);

  if (!user) {
    throw new Error('User not found');
  }

  const inventoryMetrics = await loadInventoryMetricsForUser(userId);

  const displayName = deriveNameFromMap(user.name, user.email);
  const location = profile?.location ?? 'Location pending';
  const contact = (profile?.contact?.length ? profile.contact : undefined) ?? [
    user.phone ? `Mobile: ${user.phone}` : 'Mobile: Not provided',
    `Email: ${user.email}`,
    `Preferred language: ${user.preferredLanguage.toUpperCase()}`,
  ];

  const manualOperations = (profile?.operations ?? [])
    .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
    .filter((entry) => entry.length > 0);
  const operations = manualOperations;

  const tags = (profile?.tags?.length ? profile.tags : undefined) ?? [
    'Digital-first farmer',
    `Role: ${user.role}`,
  ];

  return {
    name: displayName,
    initials: buildInitials(displayName),
    location,
    tags,
    contact,
    operations,
    insights: profile?.insights ?? [],
    goals: profile?.goals ?? [],
    photoUrl: profile?.photoUrl ?? null,
    revenue: profile?.annualRevenue ?? 0,
    rating: profile?.rating ?? 0,
    aiReliability: profile?.aiReliability ?? '--',
    onTimePerformance: profile?.onTimePerformance ?? '--',
    activeContracts: profile?.activeContracts ?? 0,
    updatedAt: (profile?.updatedAt ?? user.updatedAt ?? new Date()).toISOString(),
    inventoryReadiness: inventoryMetrics.readiness,
    holdings: inventoryMetrics.holdings,
  };
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<ProfileViewModel> {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  if (input.name) {
    user.set('name.en', input.name);
    await user.save();
  }

  const profile = await FarmerProfile.findOneAndUpdate(
    { user: user._id },
    {
      ...(input.location ? { location: input.location } : {}),
      ...(input.tags ? { tags: input.tags } : {}),
      ...(input.contact ? { contact: input.contact } : {}),
      ...(input.operations ? { operations: input.operations } : {}),
    },
    {
      new: true,
      runValidators: true,
    },
  );

  const safeProfile = profile ?? await FarmerProfile.create({
    user: user._id,
    location: input.location ?? 'Location pending',
    currentLoad: 0,
    preferredLanguage: user.preferredLanguage,
    textDirection: user.textDirection,
    holdings: [],
    tags: input.tags ?? [],
    contact: input.contact ?? [],
    operations: input.operations ?? [],
  });

  return getProfileView(safeProfile.user.toString());
}
