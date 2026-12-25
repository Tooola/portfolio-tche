import mongoose, { Schema, type Document } from 'mongoose';
import { MediaRefSchema, type IMediaRef } from './Project.js';

export interface IExpertiseItem {
  title: string;
  subtitle: string;
  description: string;
  icon: string;
}

export interface IProfile extends Document {
  key: string;
  fullName: string;
  brandName: string;
  logoMarkLetter: string;
  logoDark?: IMediaRef | null;
  logoLight?: IMediaRef | null;
  title: string;
  headline: string;
  editorialIntro: string;
  shortDomains: string[];
  biography: string[];
  vision: string;
  pedagogySummary: string;
  nationality: string;
  location: string;
  email: string;
  whatsapp: string;
  linkedin: string;
  github: string;
  photo?: IMediaRef | null;
  cv?: IMediaRef | null;
  availability: {
    available: boolean;
    label: string;
    note: string;
  };
  expertise: IExpertiseItem[];
  createdAt: Date;
  updatedAt: Date;
}

const ExpertiseItemSchema = new Schema<IExpertiseItem>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    description: { type: String, required: true, trim: true },
    icon: { type: String, trim: true, default: 'layers' },
  },
  { _id: false },
);

const ProfileSchema = new Schema<IProfile>(
  {
    key: { type: String, unique: true, default: 'primary', index: true },
    fullName: { type: String, required: true, trim: true },
    brandName: { type: String, trim: true, default: 'FAYOMI' },
    logoMarkLetter: { type: String, trim: true, maxlength: 4, default: 'F' },
    logoDark: { type: MediaRefSchema, default: null },
    logoLight: { type: MediaRefSchema, default: null },
    title: { type: String, required: true, trim: true },
    headline: { type: String, required: true, trim: true },
    editorialIntro: { type: String, trim: true, default: '' },
    shortDomains: [{ type: String, trim: true }],
    biography: [{ type: String, trim: true }],
    vision: { type: String, trim: true, default: '' },
    pedagogySummary: { type: String, trim: true, default: '' },
    nationality: { type: String, trim: true, default: 'Béninoise' },
    location: { type: String, trim: true, default: 'Bénin' },
    email: { type: String, trim: true, default: '' },
    whatsapp: { type: String, trim: true, default: '' },
    linkedin: { type: String, trim: true, default: '' },
    github: { type: String, trim: true, default: '' },
    photo: { type: MediaRefSchema, default: null },
    cv: { type: MediaRefSchema, default: null },
    availability: {
      available: { type: Boolean, default: true },
      label: { type: String, trim: true, default: 'Disponible pour opportunités & collaborations' },
      note: { type: String, trim: true, default: '' },
    },
    expertise: { type: [ExpertiseItemSchema], default: [] },
  },
  { timestamps: true },
);

export const Profile = mongoose.model<IProfile>('Profile', ProfileSchema);
