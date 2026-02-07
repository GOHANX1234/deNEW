import mongoose, { Document, Schema } from 'mongoose';

export interface IOnlineUpdate extends Document {
  id: number;
  appName: string;
  version: string;
  title: string;
  message: string;
  changelog: string | null;
  downloadUrl: string | null;
  forceUpdate: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const onlineUpdateSchema = new Schema<IOnlineUpdate>({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  appName: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
  },
  version: {
    type: String,
    required: true,
    maxlength: 20,
    trim: true,
    validate: {
      validator: function(v: string) {
        return /^\d+\.\d+\.\d+$/.test(v);
      },
      message: 'Version must follow semantic versioning (e.g., 1.0.0)'
    }
  },
  title: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
  },
  message: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true,
  },
  changelog: {
    type: String,
    default: null,
    maxlength: 2000,
    trim: true,
  },
  downloadUrl: {
    type: String,
    default: null,
    validate: {
      validator: function(v: string) {
        if (!v) return true;
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Must be a valid URL'
    }
  },
  forceUpdate: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
  collection: 'online_updates'
});

onlineUpdateSchema.index({ isActive: 1, createdAt: -1 });
onlineUpdateSchema.index({ appName: 1, version: -1 });

onlineUpdateSchema.pre<IOnlineUpdate>('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

export const OnlineUpdate = mongoose.model<IOnlineUpdate>('OnlineUpdate', onlineUpdateSchema);
