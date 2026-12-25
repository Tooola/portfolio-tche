import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface IAnalyticsVisit extends Document {
  visitorId: string;
  sessionId: string;
  path: string;
  pageTitle: string;
  referrer: string;
  referrerSource: string;
  deviceType: DeviceType;
  os: string;
  browser: string;
  language: string;
  screenWidth?: number;
  screenHeight?: number;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  timezone: string;
  durationSeconds: number;
  ipHash?: string;
  identifiedName?: string;
  identifiedEmail?: string;
  contactMessageId?: Types.ObjectId | null;
  startedAt: Date;
  lastSeenAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AnalyticsVisitSchema = new Schema<IAnalyticsVisit>(
  {
    visitorId: { type: String, required: true, index: true, maxlength: 100 },
    sessionId: { type: String, required: true, index: true, maxlength: 100 },
    path: { type: String, required: true, trim: true, maxlength: 300, index: true },
    pageTitle: { type: String, trim: true, maxlength: 200, default: '' },
    referrer: { type: String, trim: true, maxlength: 500, default: '' },
    referrerSource: { type: String, trim: true, maxlength: 80, default: 'Direct' },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop'],
      default: 'desktop',
      index: true,
    },
    os: { type: String, trim: true, maxlength: 60, default: 'Inconnu' },
    browser: { type: String, trim: true, maxlength: 60, default: 'Inconnu' },
    language: { type: String, trim: true, maxlength: 20, default: '' },
    screenWidth: { type: Number },
    screenHeight: { type: Number },
    country: { type: String, trim: true, maxlength: 80, default: 'Inconnu', index: true },
    countryCode: { type: String, trim: true, maxlength: 8, default: '' },
    region: { type: String, trim: true, maxlength: 80, default: '' },
    city: { type: String, trim: true, maxlength: 80, default: '' },
    timezone: { type: String, trim: true, maxlength: 60, default: '' },
    durationSeconds: { type: Number, default: 0, min: 0, max: 14400 },
    ipHash: { type: String, select: false, maxlength: 32 },
    identifiedName: { type: String, trim: true, maxlength: 120, default: '' },
    identifiedEmail: { type: String, trim: true, maxlength: 180, default: '' },
    contactMessageId: { type: Schema.Types.ObjectId, ref: 'ContactMessage', default: null },
    startedAt: { type: Date, default: Date.now, index: true },
    lastSeenAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);

AnalyticsVisitSchema.index({ createdAt: -1 });
AnalyticsVisitSchema.index({ visitorId: 1, createdAt: -1 });
AnalyticsVisitSchema.index({ sessionId: 1, path: 1 });

export const AnalyticsVisit = mongoose.model<IAnalyticsVisit>('AnalyticsVisit', AnalyticsVisitSchema);
