import mongoose, { Document, Schema } from 'mongoose';

export interface IKey extends Document {
  id: number;
  keyString: string;
  game: string;
  resellerId: number;
  createdAt: Date;
  expiryDate: Date | null;
  expiryDays: number;
  activatedAt: Date | null;
  deviceLimit: number;
  isRevoked: boolean;
  isPaused: boolean;
  pausedAt: Date | null;
}

const keySchema = new Schema<IKey>({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  keyString: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  game: {
    type: String,
    required: true,
  },
  resellerId: {
    type: Number,
    required: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
    default: null,
  },
  expiryDays: {
    type: Number,
    required: true,
    min: 1,
  },
  activatedAt: {
    type: Date,
    default: null,
  },
  deviceLimit: {
    type: Number,
    required: true,
    min: 1,
  },
  isRevoked: {
    type: Boolean,
    default: false,
  },
  isPaused: {
    type: Boolean,
    default: false,
  },
  pausedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
  collection: 'keys'
});

keySchema.index({ resellerId: 1, isRevoked: 1 });
keySchema.index({ expiryDate: 1, isRevoked: 1 });

export const Key = mongoose.model<IKey>('Key', keySchema);
