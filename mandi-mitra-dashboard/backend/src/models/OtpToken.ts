import { Schema, model, type Document, type Model, type Types } from 'mongoose';

export interface OtpTokenDocument extends Document {
  user?: Types.ObjectId;
  phone?: string;
  email?: string;
  code: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}

const otpTokenSchema = new Schema<OtpTokenDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    phone: { type: String },
    email: { type: String },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

otpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpTokenSchema.index({ phone: 1 }, { sparse: true });
otpTokenSchema.index({ email: 1 }, { sparse: true });

export const OtpToken = model<OtpTokenDocument, Model<OtpTokenDocument>>('OtpToken', otpTokenSchema);
