import { Schema, model, type Document, type Model, type Types } from 'mongoose';

export interface InventorySequenceDocument extends Document {
  user: Types.ObjectId;
  current: number;
  updatedAt: Date;
}

const inventorySequenceSchema = new Schema<InventorySequenceDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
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

export const InventorySequence = model<InventorySequenceDocument, Model<InventorySequenceDocument>>(
  'InventorySequence',
  inventorySequenceSchema,
);
