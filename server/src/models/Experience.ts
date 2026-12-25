import mongoose, { Schema, type Document } from 'mongoose';

export interface IExperience extends Document {
  organization: string;
  role: string;
  period: string;
  location: string;
  type: string;
  description: string;
  responsibilities: string[];
  contributions: string[];
  technologies: string[];
  periodNote?: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    period: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    type: { type: String, trim: true, default: 'Expérience professionnelle' },
    description: { type: String, trim: true, default: '' },
    responsibilities: [{ type: String, trim: true }],
    contributions: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
    periodNote: { type: String, trim: true, default: '' },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

export const Experience = mongoose.model<IExperience>('Experience', ExperienceSchema);
