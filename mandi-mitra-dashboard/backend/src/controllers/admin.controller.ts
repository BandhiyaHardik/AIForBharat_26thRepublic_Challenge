import { Types } from 'mongoose';
import createHttpError from 'http-errors';
import { z } from 'zod';
import { asyncHandler } from '../middleware/async-handler.js';
import { User, USER_ROLE_VALUES, type UserRole } from '../models/User.js';

const listUsersQuerySchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(['all', ...USER_ROLE_VALUES] as [string, ...UserRole[]]).optional(),
  limit: z.coerce.number().min(1).max(200).optional(),
});

const updateUserRoleParamsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), {
    message: 'Invalid user identifier',
  }),
});

const updateUserRoleBodySchema = z.object({
  role: z.enum(USER_ROLE_VALUES),
});

const createUserBodySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().transform((value) => value.toLowerCase()),
  phone: z.string().min(3).max(20),
  password: z.string().min(8),
  role: z.literal('admin').default('admin'),
});

const toPlainName = (name?: Record<string, string> | Map<string, string>): string => {
  if (!name) {
    return 'Unnamed user';
  }
  if (name instanceof Map) {
    const preferred = name.get('en') ?? Array.from(name.values())[0];
    return preferred ?? 'Unnamed user';
  }
  return name.en ?? Object.values(name)[0] ?? 'Unnamed user';
};

export const listUsers = asyncHandler(async (req, res) => {
  const { search, role, limit = 100 } = listUsersQuerySchema.parse(req.query);

  const filter: Record<string, unknown> = {};
  if (role && role !== 'all') {
    filter.role = role;
  }
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [
      { email: regex },
      { phone: regex },
      { farmerId: regex },
      { 'name.en': regex },
    ];
  }

  const [users, total, breakdown] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('farmerId role email phone name preferredLanguage lastLogin status createdAt updatedAt')
      .lean(),
    User.countDocuments(filter),
    User.aggregate<{ _id: UserRole; count: number }>([
      { $match: filter },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
  ]);

  const byRole: Record<UserRole, number> = USER_ROLE_VALUES.reduce((acc, value) => {
    acc[value] = 0;
    return acc;
  }, {} as Record<UserRole, number>);

  for (const entry of breakdown) {
    if (!entry) {
      continue;
    }
    const { _id: roleKey, count } = entry;
    if (roleKey && typeof count === 'number') {
      byRole[roleKey] = count;
    }
  }

  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    users: users.map((user) => ({
      id: user._id.toString(),
      farmerId: user.farmerId ?? null,
      role: user.role,
      email: user.email,
      phone: user.phone ?? null,
      name: toPlainName(user.name as Map<string, string> | Record<string, string>),
      lastLogin: user.lastLogin ?? null,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })),
    summary: {
      total,
      byRole,
    },
    availableRoles: USER_ROLE_VALUES,
  });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = createUserBodySchema.parse(req.body);

  const existing = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existing) {
    throw createHttpError(409, 'An account with that email or phone already exists');
  }

  const passwordHash = await User.hashPassword(password);

  const user = await User.create({
    email,
    passwordHash,
    name: { en: name },
    phone,
    role,
    preferredLanguage: 'en',
    textDirection: 'ltr',
    status: 'active',
  });

  res.status(201).json({
    success: true,
    message: 'Admin account created',
    user: {
      id: user._id.toString(),
      farmerId: user.farmerId ?? null,
      role: user.role,
      email: user.email,
      phone: user.phone ?? null,
      name: toPlainName(user.name as Map<string, string> | Record<string, string>),
      lastLogin: user.lastLogin ?? null,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = updateUserRoleParamsSchema.parse(req.params);
  const { role } = updateUserRoleBodySchema.parse(req.body);

  if (!req.authUser) {
    throw createHttpError(401, 'Authentication required');
  }

  if (req.authUser.id === id && role !== 'admin') {
    throw createHttpError(400, 'You cannot remove your own admin access');
  }

  const user = await User.findById(id);
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  if (user.role === role) {
    res.json({
      success: true,
      message: 'Role unchanged',
      user: {
        id: user._id.toString(),
        role: user.role,
      },
    });
    return;
  }

  user.role = role;
  await user.save();

  res.json({
    success: true,
    message: 'Role updated',
    user: {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      farmerId: user.farmerId,
    },
  });
});
