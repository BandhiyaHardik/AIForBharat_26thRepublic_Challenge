import { Schema, model, type Document, type Model } from 'mongoose';

export type AlertType = 'price' | 'crowd' | 'weather';
export type AlertPriority = 'high' | 'medium' | 'low';

export interface MarketAlertDocument extends Document {
  type: AlertType;
  message: string;
  emoji: string;
  priority: AlertPriority;
  mandiCode?: string;
  issuedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const marketAlertSchema = new Schema<MarketAlertDocument>(
  {
    type: { type: String, enum: ['price', 'crowd', 'weather'], required: true },
    message: { type: String, required: true },
    emoji: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    mandiCode: { type: String },
    issuedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const MarketAlert = model<MarketAlertDocument, Model<MarketAlertDocument>>(
  'MarketAlert',
  marketAlertSchema,
);
