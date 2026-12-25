import mongoose, { Schema, type Document } from 'mongoose';

export type EducationCategory = 'diploma' | 'certification' | 'attestation' | 'seminar' | 'training';

export interface IEducation extends Document {
  title: string;
  institution: string;
  period: string;
  category: EducationCategory;
  status: string;
  description: string;
  isEditableNotice?: string;
  credentialUrl?: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const EducationSchema = new Schema<IEducation>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    institution: { type: String, trim: true, default: '' },
    period: { type: String, trim: true, default: '' },
    category: {
      type: String,
      enum: ['diploma', 'certification', 'attestation', 'seminar', 'training'],
      default: 'diploma',
      index: true,
    },
    status: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    isEditableNotice: { type: String, trim: true, default: '' },
    credentialUrl: { type: String, trim: true, default: '' },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

export const Education = mongoose.model<IEducation>('Education', EducationSchema);
