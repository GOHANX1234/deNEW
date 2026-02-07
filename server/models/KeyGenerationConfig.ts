import mongoose, { Document, Schema } from 'mongoose';

export interface IGameOption {
  name: string;
  enabled: boolean;
}

export interface IDeviceLimitOption {
  limit: number;
  label: string;
  enabled: boolean;
}

export interface IPricingTier {
  days: number;
  credits: number;
  enabled: boolean;
}

export interface IKeyGenerationConfig extends Document {
  id: number;
  gameOptions: IGameOption[];
  deviceLimitOptions: IDeviceLimitOption[];
  pricingTiers: IPricingTier[];
  updatedAt: Date;
}

const GameOptionSchema = new Schema({
  name: { type: String, required: true },
  enabled: { type: Boolean, default: true }
}, { _id: false });

const DeviceLimitOptionSchema = new Schema({
  limit: { type: Number, required: true },
  label: { type: String, required: true },
  enabled: { type: Boolean, default: true }
}, { _id: false });

const PricingTierSchema = new Schema({
  days: { type: Number, required: true },
  credits: { type: Number, required: true },
  enabled: { type: Boolean, default: true }
}, { _id: false });

const KeyGenerationConfigSchema = new Schema({
  id: { type: Number, required: true, unique: true, default: 1 },
  gameOptions: { type: [GameOptionSchema], default: [] },
  deviceLimitOptions: { type: [DeviceLimitOptionSchema], default: [] },
  pricingTiers: { type: [PricingTierSchema], default: [] },
  updatedAt: { type: Date, default: Date.now }
});

KeyGenerationConfigSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export const KeyGenerationConfig = mongoose.model<IKeyGenerationConfig>('KeyGenerationConfig', KeyGenerationConfigSchema);

export const DEFAULT_CONFIG = {
  id: 1,
  gameOptions: [
    { name: 'PUBG MOBILE', enabled: true },
    { name: 'LAST ISLAND OF SURVIVAL', enabled: true },
    { name: 'FREE FIRE', enabled: true },
  ],
  deviceLimitOptions: [
    { limit: 1, label: '1 Device', enabled: true },
    { limit: 2, label: '2 Devices', enabled: true },
    { limit: 100, label: '100 Devices (Unlimited)', enabled: true },
  ],
  pricingTiers: [
    { days: 5, credits: 0.5, enabled: true },
    { days: 10, credits: 1, enabled: true },
    { days: 20, credits: 2, enabled: true },
    { days: 30, credits: 3, enabled: true },
    { days: 60, credits: 6, enabled: true },
  ],
};
