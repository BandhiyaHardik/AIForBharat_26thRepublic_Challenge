import { Schema, model, type Document, type Model, type Types } from 'mongoose';

export type InventoryStatus = 'stored' | 'reserved' | 'in-transit' | 'sold' | 'archived';
export type InventoryCondition = 'fresh' | 'cooled' | 'dry' | 'processing';
export type InventoryUnit = 'kg' | 'quintal' | 'tonne';

export interface InventoryItemDocument extends Document {
  user: Types.ObjectId;
  fid: string;
  crop: string;
  variety?: string;
  grade?: string;
  quantityKg: number;
  unit: InventoryUnit;
  status: InventoryStatus;
  condition: InventoryCondition;
  storageLocation?: string;
  minPricePerKg?: number;
  targetPricePerKg?: number;
  harvestDate?: Date;
  expiresAt?: Date;
  notes?: string;
  tags: string[];
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inventoryItemSchema = new Schema<InventoryItemDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fid: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    crop: {
      type: String,
      required: true,
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
    },
    grade: {
      type: String,
      trim: true,
    },
    quantityKg: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      enum: ['kg', 'quintal', 'tonne'],
      default: 'kg',
    },
    status: {
      type: String,
      enum: ['stored', 'reserved', 'in-transit', 'sold', 'archived'],
      default: 'stored',
      index: true,
    },
    condition: {
      type: String,
      enum: ['fresh', 'cooled', 'dry', 'processing'],
      default: 'fresh',
    },
    storageLocation: {
      type: String,
      trim: true,
    },
    minPricePerKg: {
      type: Number,
      min: 0,
    },
    targetPricePerKg: {
      type: Number,
      min: 0,
    },
    harvestDate: {
      type: Date,
    },
    expiresAt: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    tags: {
      type: [String],
      default: [],
    },
    archived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

inventoryItemSchema.index({ user: 1, crop: 1, status: 1 });

export const InventoryItem = model<InventoryItemDocument, Model<InventoryItemDocument>>(
  'InventoryItem',
  inventoryItemSchema,
);
