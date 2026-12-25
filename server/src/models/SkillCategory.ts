import mongoose, { Schema, type Document } from 'mongoose';

export interface ISkillCategory extends Document {
  name: string;
  slug: string;
  description: string;
  icon: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SkillCategorySchema = new Schema<ISkillCategory>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true, default: '' },
    icon: { type: String, trim: true, default: 'code' },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const SkillCategory = mongoose.model<ISkillCategory>('SkillCategory', SkillCategorySchema);
