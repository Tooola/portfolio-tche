import type { Request, Response } from 'express';
import { MediaAsset } from '../models/MediaAsset.js';
import { saveUploadedFile, deleteUploadedFile } from '../services/mediaService.js';
import { isCloudinaryConfigured } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadSingleImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Aucune image fournie.');
  }
  const folder = typeof req.body.folder === 'string' ? req.body.folder : 'images';
  const uploaded = await saveUploadedFile(req.file, folder, 'image');

  res.status(201).json({
    success: true,
    message: 'Image importée avec succès.',
    data: uploaded,
  });
});

export const uploadMultipleImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new ApiError(400, 'Aucune image fournie.');
  }
  const folder = typeof req.body.folder === 'string' ? req.body.folder : 'gallery';
  const results = await Promise.all(files.map((file) => saveUploadedFile(file, folder, 'image')));

  res.status(201).json({
    success: true,
    message: `${results.length} image(s) importée(s) avec succès.`,
    data: results,
  });
});

export const uploadCvDocument = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Aucun fichier PDF fourni.');
  }
  const uploaded = await saveUploadedFile(req.file, 'documents', 'raw');

  res.status(201).json({
    success: true,
    message: 'CV PDF importé avec succès.',
    data: uploaded,
  });
});

export const listMediaAssets = asyncHandler(async (_req: Request, res: Response) => {
  const assets = await MediaAsset.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({
    success: true,
    data: {
      provider: isCloudinaryConfigured ? 'cloudinary' : 'local',
      assets,
    },
  });
});

export const removeMediaAsset = asyncHandler(async (req: Request, res: Response) => {
  const { publicId } = req.body as { publicId?: string };
  if (!publicId || typeof publicId !== 'string') {
    throw new ApiError(400, 'Identifiant du média (publicId) requis.');
  }
  await deleteUploadedFile(publicId);
  res.json({
    success: true,
    message: 'Média supprimé avec succès.',
  });
});
