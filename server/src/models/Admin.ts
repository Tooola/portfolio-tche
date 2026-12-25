import mongoose, { Schema, type Document } from 'mongoose';

export interface IAdmin extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'superadmin' | 'admin';
  isActive: boolean;
  otpEnabled: boolean;
  otpCodeHash?: string;
  otpExpiresAt?: Date;
  otpAttempts: number;
  otpLastSentAt?: Date;
  failedLoginAttempts: number;
  lockedUntil?: Date | null;
  lastLoginAt?: Date;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['superadmin', 'admin'], default: 'admin' },
    isActive: { type: Boolean, default: true },
    otpEnabled: { type: Boolean, default: false },
    otpCodeHash: { type: String, select: false },
    otpExpiresAt: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
    otpLastSentAt: { type: Date, select: false },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },
    lastLoginAt: { type: Date },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
  },
  { timestamps: true },
);

AdminSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const clean = { ...(ret as unknown as Record<string, unknown>) };
    delete clean.passwordHash;
    delete clean.otpCodeHash;
    delete clean.otpExpiresAt;
    delete clean.otpAttempts;
    delete clean.otpLastSentAt;
    delete clean.failedLoginAttempts;
    delete clean.lockedUntil;
    delete clean.resetPasswordTokenHash;
    delete clean.resetPasswordExpiresAt;
    return clean;
  },
});

export const Admin = mongoose.model<IAdmin>('Admin', AdminSchema);
