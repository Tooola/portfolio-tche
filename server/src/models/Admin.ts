import mongoose, { Schema, type Document } from 'mongoose';

export interface IAdmin extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'superadmin' | 'admin';
  isActive: boolean;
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
    delete clean.resetPasswordTokenHash;
    delete clean.resetPasswordExpiresAt;
    return clean;
  },
});

export const Admin = mongoose.model<IAdmin>('Admin', AdminSchema);
