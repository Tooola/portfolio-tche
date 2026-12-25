import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ISkill extends Document {
  name: string;
  category: Types.ObjectId;
  description: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: Schema.Types.ObjectId, ref: 'SkillCategory', required: true, index: true },
    description: { type: String, trim: true, default: '' },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true },
);

SkillSchema.index({ category: 1, displayOrder: 1 });

export const Skill = mongoose.model<ISkill>('Skill', SkillSchema);
