import { Schema, model, type Document, type Model, type Types } from 'mongoose';

export interface FarmerProfileDocument extends Document {
  user: Types.ObjectId;
  location: string;
  currentLoad: number;
  preferredLanguage: string;
  textDirection: 'ltr' | 'rtl';
  holdings: {
    crop: string;
    quantityKg: number;
    lastUpdated: Date;
  }[];
  tags: string[];
  contact: string[];
  operations: string[];
  insights: string[];
  goals: string[];
  photoUrl: string | null;
  annualRevenue: number;
  rating: number;
  aiReliability: number;
  onTimePerformance: number;
  activeContracts: number;
  createdAt: Date;
  updatedAt: Date;
}

const holdingSchema = new Schema(
  {
    crop: { type: String, required: true },
    quantityKg: { type: Number, required: true },
    lastUpdated: { type: Date, default: Date.now },
  },
  { _id: false },
);

const farmerProfileSchema = new Schema<FarmerProfileDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    location: {
      type: String,
      required: true,
    },
    currentLoad: {
      type: Number,
      required: true,
      min: 0,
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
    holdings: {
      type: [holdingSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    contact: {
      type: [String],
      default: [],
    },
    operations: {
      type: [String],
      default: [],
    },
    insights: {
      type: [String],
      default: [],
    },
    goals: {
      type: [String],
      default: [],
    },
    photoUrl: {
      type: String,
      default: null,
    },
    annualRevenue: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    aiReliability: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    onTimePerformance: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    activeContracts: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const FarmerProfile = model<FarmerProfileDocument, Model<FarmerProfileDocument>>(
  'FarmerProfile',
  farmerProfileSchema,
);
