import { Schema, model, type Document, type Model, type HydratedDocument, type Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLE_VALUES = [
  'farmer',
  'field-manager',
  'logistics',
  'quality',
  'viewer',
  'admin',
] as const;

export type UserRole = typeof USER_ROLE_VALUES[number];

export interface UserDocument extends Document {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  name: Map<string, string>;
  phone?: string;
  farmerId?: string;
  role: UserRole;
  preferredLanguage: string;
  textDirection: 'ltr' | 'rtl';
  lastLogin?: Date;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

export interface UserModel extends Model<UserDocument> {
  hashPassword(password: string): Promise<string>;
}

const userSchema = new Schema<UserDocument, UserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    name: {
      type: Map,
      of: String,
      default: () => new Map(),
    },
    phone: {
      type: String,
      sparse: true,
      trim: true,
    },
    farmerId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    role: {
      type: String,
      enum: USER_ROLE_VALUES,
      default: 'farmer',
    },
    preferredLanguage: {
      type: String,
      default: 'en',
    },
    textDirection: {
      type: String,
      enum: ['ltr', 'rtl'],
      default: 'ltr',
    },
    lastLogin: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: (_doc: HydratedDocument<UserDocument>, ret: Record<string, unknown>) => {
        delete ret.passwordHash;
        return ret;
      },
    },
  },
);

userSchema.methods.comparePassword = async function comparePassword(candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.passwordHash);
};

userSchema.statics.hashPassword = async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const User = model<UserDocument, UserModel>('User', userSchema);
