import mongoose, { Schema, type Document } from 'mongoose';
import { MediaRefSchema, type IMediaRef } from './Project.js';

export type CampaignPublishMode = 'draft' | 'immediate' | 'scheduled';
export type CampaignDisplayMode = 'carousel-with-default' | 'replace-hero';
export type CampaignVisualEffect = 'none' | 'snow' | 'sparkles' | 'confetti' | 'petals';

export interface IHeroCampaign extends Document {
  title: string;
  publishMode: CampaignPublishMode;
  isEnabled: boolean;
  startAt?: Date | null;
  endAt?: Date | null;
  repeatYearly: boolean;
  priority: number;
  displayMode: CampaignDisplayMode;
  badgeLabel: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  backgroundImage?: IMediaRef | null;
  backgroundImageMobile?: IMediaRef | null;
  portraitOverride?: IMediaRef | null;
  logoOverride?: IMediaRef | null;
  overlayOpacity: number;
  accentColor: string;
  visualEffect: CampaignVisualEffect;
  createdAt: Date;
  updatedAt: Date;
}

const HeroCampaignSchema = new Schema<IHeroCampaign>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    publishMode: {
      type: String,
      enum: ['draft', 'immediate', 'scheduled'],
      default: 'draft',
      index: true,
    },
    isEnabled: { type: Boolean, default: true, index: true },
    startAt: { type: Date, default: null },
    endAt: { type: Date, default: null },
    repeatYearly: { type: Boolean, default: false },
    priority: { type: Number, default: 10 },
    displayMode: {
      type: String,
      enum: ['carousel-with-default', 'replace-hero'],
      default: 'carousel-with-default',
    },
    badgeLabel: { type: String, trim: true, maxlength: 80, default: '' },
    headline: { type: String, trim: true, maxlength: 220, default: '' },
    subtitle: { type: String, trim: true, maxlength: 500, default: '' },
    ctaLabel: { type: String, trim: true, maxlength: 60, default: '' },
    ctaUrl: { type: String, trim: true, maxlength: 400, default: '' },
    secondaryCtaLabel: { type: String, trim: true, maxlength: 60, default: '' },
    secondaryCtaUrl: { type: String, trim: true, maxlength: 400, default: '' },
    backgroundImage: { type: MediaRefSchema, default: null },
    backgroundImageMobile: { type: MediaRefSchema, default: null },
    portraitOverride: { type: MediaRefSchema, default: null },
    logoOverride: { type: MediaRefSchema, default: null },
    overlayOpacity: { type: Number, default: 55, min: 0, max: 90 },
    accentColor: { type: String, trim: true, default: '#2563EB' },
    visualEffect: {
      type: String,
      enum: ['none', 'snow', 'sparkles', 'confetti', 'petals'],
      default: 'none',
    },
  },
  { timestamps: true },
);

HeroCampaignSchema.index({ isEnabled: 1, publishMode: 1, priority: -1 });

export const HeroCampaign = mongoose.model<IHeroCampaign>('HeroCampaign', HeroCampaignSchema);
