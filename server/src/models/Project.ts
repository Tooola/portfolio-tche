import mongoose, { Schema, type Document } from 'mongoose';

export interface IMediaRef {
  url: string;
  publicId?: string;
  alt?: string;
  caption?: string;
  filename?: string;
  provider?: 'cloudinary' | 'local' | 'external';
}

export const MediaRefSchema = new Schema<IMediaRef>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, trim: true, default: '' },
    caption: { type: String, trim: true, default: '' },
    filename: { type: String, trim: true },
    provider: { type: String, enum: ['cloudinary', 'local', 'external'], default: 'local' },
  },
  { _id: false },
);

export type ProjectCategory =
  | 'web-development'
  | 'data-ai'
  | 'business-solutions'
  | 'ui-ux-design'
  | 'prototypes-concepts';

export type ProjectStatus =
  | 'deployed'
  | 'completed'
  | 'developed-not-deployed'
  | 'prototype'
  | 'conceptual'
  | 'concept-not-deployed';

export interface ICaseStudySection {
  key: string;
  title: string;
  content: string;
}

export interface IArchitectureLayer {
  id: string;
  label: string;
  subtitle: string;
  items: string[];
  accent?: 'blue' | 'cyan' | 'slate' | 'indigo';
}

export interface IProject extends Document {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  problem: string;
  objectives: string[];
  solution: string;
  features: string[];
  contributions: string[];
  technologies: string[];
  category: ProjectCategory;
  participationType: string;
  role: string;
  status: ProjectStatus;
  statusLabel?: string;
  disclaimer?: string;
  note?: string;
  coverImage?: IMediaRef | null;
  gallery: IMediaRef[];
  demoUrl?: string;
  githubUrl?: string;
  isFeatured: boolean;
  isPublished: boolean;
  isCaseStudy: boolean;
  caseStudySections: ICaseStudySection[];
  architectureLayers: IArchitectureLayer[];
  priority: number;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CaseStudySectionSchema = new Schema<ICaseStudySection>(
  {
    key: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const ArchitectureLayerSchema = new Schema<IArchitectureLayer>(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    items: [{ type: String, trim: true }],
    accent: { type: String, enum: ['blue', 'cyan', 'slate', 'indigo'], default: 'blue' },
  },
  { _id: false },
);

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 500 },
    fullDescription: { type: String, default: '', trim: true },
    problem: { type: String, default: '', trim: true },
    objectives: [{ type: String, trim: true }],
    solution: { type: String, default: '', trim: true },
    features: [{ type: String, trim: true }],
    contributions: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
    category: {
      type: String,
      required: true,
      enum: ['web-development', 'data-ai', 'business-solutions', 'ui-ux-design', 'prototypes-concepts'],
      index: true,
    },
    participationType: { type: String, required: true, trim: true, default: 'Projet personnel' },
    role: { type: String, default: '', trim: true },
    status: {
      type: String,
      required: true,
      enum: ['deployed', 'completed', 'developed-not-deployed', 'prototype', 'conceptual', 'concept-not-deployed'],
      index: true,
    },
    statusLabel: { type: String, trim: true },
    disclaimer: { type: String, trim: true },
    note: { type: String, trim: true },
    coverImage: { type: MediaRefSchema, default: null },
    gallery: { type: [MediaRefSchema], default: [] },
    demoUrl: { type: String, trim: true, default: '' },
    githubUrl: { type: String, trim: true, default: '' },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    isCaseStudy: { type: Boolean, default: false },
    caseStudySections: { type: [CaseStudySectionSchema], default: [] },
    architectureLayers: { type: [ArchitectureLayerSchema], default: [] },
    priority: { type: Number, default: 0 },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

ProjectSchema.index({ isPublished: 1, displayOrder: 1, priority: -1 });
ProjectSchema.index({ category: 1, isPublished: 1 });

export const Project = mongoose.model<IProject>('Project', ProjectSchema);
