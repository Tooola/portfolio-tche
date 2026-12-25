import mongoose, { Schema, type Document } from 'mongoose';

export type MessageStatus = 'unread' | 'read' | 'archived';

export interface IContactMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  ipHash?: string;
  userAgent?: string;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread', index: true },
    ipHash: { type: String, select: false },
    userAgent: { type: String, select: false, maxlength: 300 },
    readAt: { type: Date },
  },
  { timestamps: true },
);

ContactMessageSchema.index({ status: 1, createdAt: -1 });

export const ContactMessage = mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema);
