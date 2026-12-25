import mongoose, { Schema, type Document } from 'mongoose';

export interface IMediaAsset extends Document {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local';
  resourceType: 'image' | 'raw';
  mimeType: string;
  bytes: number;
  originalName: string;
  folder: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, unique: true, trim: true },
    provider: { type: String, enum: ['cloudinary', 'local'], required: true },
    resourceType: { type: String, enum: ['image', 'raw'], required: true },
    mimeType: { type: String, required: true },
    bytes: { type: Number, required: true },
    originalName: { type: String, required: true },
    folder: { type: String, default: 'general' },
  },
  { timestamps: true },
);

export const MediaAsset = mongoose.model<IMediaAsset>('MediaAsset', MediaAssetSchema);
