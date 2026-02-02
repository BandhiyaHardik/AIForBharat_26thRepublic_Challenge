import { Schema, model, type Document, type Model } from 'mongoose';

export type PriceTrend = 'up' | 'down' | 'stable';
export type DemandLevel = 'high' | 'medium' | 'low';

export interface MandiDocument extends Document {
  code: string;
  name: string;
  distanceKm: number;
  travelTimeMinutes: number;
  currentPrice: number;
  priceChange: PriceTrend;
  aiScore: number;
  demandLevel: DemandLevel;
  volumeTraded: number;
  waitTimeMinutes: number;
  buyerCount: number;
  isBestChoice: boolean;
  weatherOutlook?: string;
  updatedAt: Date;
  createdAt: Date;
}

const mandiSchema = new Schema<MandiDocument>(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    distanceKm: { type: Number, required: true, min: 0 },
    travelTimeMinutes: { type: Number, required: true, min: 0 },
    currentPrice: { type: Number, required: true, min: 0 },
    priceChange: { type: String, enum: ['up', 'down', 'stable'], required: true },
    aiScore: { type: Number, required: true, min: 0, max: 100 },
    demandLevel: { type: String, enum: ['high', 'medium', 'low'], required: true },
    volumeTraded: { type: Number, required: true, min: 0 },
    waitTimeMinutes: { type: Number, required: true, min: 0 },
    buyerCount: { type: Number, required: true, min: 0 },
    isBestChoice: { type: Boolean, default: false },
    weatherOutlook: { type: String },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const Mandi = model<MandiDocument, Model<MandiDocument>>('Mandi', mandiSchema);
