import { Schema, model, type Document, type Model } from 'mongoose';

export interface FarmerSequenceDocument extends Document {
  key: string;
  current: number;
  updatedAt: Date;
}

const farmerSequenceSchema = new Schema<FarmerSequenceDocument>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'farmer',
    },
    current: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: {
      createdAt: false,
      updatedAt: true,
    },
    versionKey: false,
  },
);

export const FarmerSequence = model<FarmerSequenceDocument, Model<FarmerSequenceDocument>>(
  'FarmerSequence',
  farmerSequenceSchema,
);
