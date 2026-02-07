import mongoose, { Document, Schema } from 'mongoose';

export interface IAdminLog extends Document {
  id: number;
  action: string;
  category: string;
  details: string;
  adminUsername: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}

const adminLogSchema = new Schema<IAdminLog>({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  action: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['auth', 'reseller', 'key', 'token', 'config', 'system', 'update'],
  },
  details: {
    type: String,
    required: true,
  },
  adminUsername: {
    type: String,
    required: true,
  },
  ipAddress: {
    type: String,
    default: 'unknown',
  },
  userAgent: {
    type: String,
    default: 'unknown',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: false,
  collection: 'admin_logs'
});

adminLogSchema.index({ timestamp: -1 });
adminLogSchema.index({ category: 1 });

export const AdminLog = mongoose.model<IAdminLog>('AdminLog', adminLogSchema);
