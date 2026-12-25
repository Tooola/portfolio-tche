import mongoose, { Schema, type Document } from 'mongoose';
import { MediaRefSchema, type IMediaRef } from './Project.js';

export interface ISiteSettings extends Document {
  key: string;
  siteTitle: string;
  siteTagline: string;
  metaDescription: string;
  metaKeywords: string[];
  defaultTheme: 'dark' | 'light';
  ogImage?: IMediaRef | null;
  contactEmail: string;
  whatsapp: string;
  whatsappEnabled: boolean;
  whatsappDefaultMessage: string;
  linkedin: string;
  github: string;
  location: string;
  footerText: string;
  availabilityEnabled: boolean;
  heroCarouselAutoplay: boolean;
  heroCarouselIntervalMs: number;
  heroIncludeDefaultSlide: boolean;
  heroTimezone: string;
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, unique: true, default: 'global', index: true },
    siteTitle: { type: String, required: true, trim: true },
    siteTagline: { type: String, trim: true, default: '' },
    metaDescription: { type: String, trim: true, default: '' },
    metaKeywords: [{ type: String, trim: true }],
    defaultTheme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    ogImage: { type: MediaRefSchema, default: null },
    contactEmail: { type: String, trim: true, default: '' },
    whatsapp: { type: String, trim: true, default: '' },
    whatsappEnabled: { type: Boolean, default: true },
    whatsappDefaultMessage: {
      type: String,
      trim: true,
      default: 'Bonjour FAYOMI Ezéchias, je souhaite échanger au sujet d’une opportunité ou d’un projet.',
    },
    linkedin: { type: String, trim: true, default: '' },
    github: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: 'Bénin' },
    footerText: {
      type: String,
      trim: true,
      default: 'Conçu et développé avec exigence pour présenter des solutions numériques concrètes.',
    },
    availabilityEnabled: { type: Boolean, default: true },
    heroCarouselAutoplay: { type: Boolean, default: true },
    heroCarouselIntervalMs: { type: Number, default: 6500, min: 3000, max: 30000 },
    heroIncludeDefaultSlide: { type: Boolean, default: true },
    heroTimezone: { type: String, trim: true, default: 'Africa/Porto-Novo' },
  },
  { timestamps: true },
);

export const SiteSettings = mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
