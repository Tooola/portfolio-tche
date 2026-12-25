import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGIN_LOCKED'
  | 'OTP_SENT'
  | 'OTP_VERIFIED'
  | 'OTP_FAILED'
  | 'OTP_TOGGLED'
  | 'LOGOUT'
  | 'PASSWORD_CHANGED'
  | 'PASSWORD_RESET_REQUESTED'
  | 'PASSWORD_RESET_COMPLETED'
  | 'PROJECT_CREATED'
  | 'PROJECT_UPDATED'
  | 'PROJECT_DELETED'
  | 'CAMPAIGN_CREATED'
  | 'CAMPAIGN_DELETED'
  | 'SETTINGS_UPDATED'
  | 'PROFILE_UPDATED'
  | 'ANALYTICS_CLEARED';

export interface IAuditLog extends Document {
  adminId?: Types.ObjectId | null;
  email: string;
  action: AuditAction;
  status: 'success' | 'warning' | 'danger';
  details: string;
  ipHash?: string;
  userAgent?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', default: null, index: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    action: { type: String, required: true, index: true },
    status: { type: String, enum: ['success', 'warning', 'danger'], default: 'success' },
    details: { type: String, trim: true, maxlength: 400, default: '' },
    ipHash: { type: String, trim: true, maxlength: 32 },
    userAgent: { type: String, trim: true, maxlength: 240 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
