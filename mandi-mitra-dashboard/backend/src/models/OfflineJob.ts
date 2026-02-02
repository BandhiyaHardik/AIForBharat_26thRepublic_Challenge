import { Schema, model, type Document, type Model } from 'mongoose';

export interface OfflineJobDocument extends Document {
  type: string;
  payload: Record<string, unknown>;
  state: 'pending' | 'processed' | 'failed';
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const offlineJobSchema = new Schema<OfflineJobDocument>(
  {
    type: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
    state: {
      type: String,
      enum: ['pending', 'processed', 'failed'],
      default: 'pending',
    },
    processedAt: { type: Date },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

offlineJobSchema.index({ state: 1, createdAt: -1 });

export const OfflineJob = model<OfflineJobDocument, Model<OfflineJobDocument>>('OfflineJob', offlineJobSchema);
