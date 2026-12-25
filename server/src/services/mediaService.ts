import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import type { UploadApiResponse } from 'cloudinary';
import { cloudinary } from '../config/cloudinary.js';
import { env, isCloudinaryConfigured } from '../config/env.js';
import { MediaAsset } from '../models/MediaAsset.js';
import { ApiError } from '../utils/ApiError.js';
import { slugify } from '../utils/slugify.js';
import { logger } from '../utils/logger.js';
import { verifyFileSignature } from '../utils/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const LOCAL_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'application/pdf': '.pdf',
};

export interface UploadedMediaResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local';
  resourceType: 'image' | 'raw';
  filename: string;
  mimeType: string;
  bytes: number;
}

function safeFolder(folder: string): string {
  return folder
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40) || 'general';
}

export async function saveUploadedFile(
  file: Express.Multer.File,
  folder = 'general',
  resourceType: 'image' | 'raw' = 'image',
): Promise<UploadedMediaResult> {
  // Security: verify real magic bytes instead of trusting client-supplied MIME header alone
  if (!verifyFileSignature(file.buffer, file.mimetype)) {
    throw new ApiError(
      400,
      'Contenu de fichier invalide ou ne correspondant pas au format déclaré.',
      undefined,
      'INVALID_FILE_SIGNATURE',
    );
  }

  const cleanFolder = safeFolder(folder);
  const baseName = slugify(path.parse(file.originalname).name) || 'asset';
  const uniqueSuffix = crypto.randomBytes(6).toString('hex');

  if (isCloudinaryConfigured) {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `${env.CLOUDINARY_FOLDER}/${cleanFolder}`,
          public_id: `${baseName}-${uniqueSuffix}`,
          resource_type: resourceType,
          ...(resourceType === 'image'
            ? {
                transformation: [{ quality: 'auto', fetch_format: 'auto', width: 1920, crop: 'limit' }],
              }
            : {}),
        },
        (error, res) => {
          if (error || !res) {
            const msg =
              error && typeof error === 'object' && 'message' in error
                ? String((error as { message: unknown }).message)
                : 'Échec de l’envoi vers Cloudinary.';
            reject(
              new ApiError(
                502,
                `Erreur Cloudinary : ${msg}`,
                undefined,
                'CLOUDINARY_UPLOAD_ERROR',
              ),
            );
            return;
          }
          resolve(res);
        },
      );
      uploadStream.end(file.buffer);
    });

    await MediaAsset.create({
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
      resourceType,
      mimeType: file.mimetype,
      bytes: result.bytes,
      originalName: file.originalname,
      folder: cleanFolder,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
      resourceType,
      filename: file.originalname,
      mimeType: file.mimetype,
      bytes: result.bytes,
    };
  }

  // Fallback local storage (development / self-hosted servers without Cloudinary keys)
  const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname).toLowerCase() || '.bin';
  const dir = path.join(LOCAL_UPLOAD_DIR, cleanFolder);
  await fs.mkdir(dir, { recursive: true });
  const storedFilename = `${baseName}-${uniqueSuffix}${ext}`;
  const fullPath = path.join(dir, storedFilename);
  await fs.writeFile(fullPath, file.buffer);

  const publicId = `local/${cleanFolder}/${storedFilename}`;
  const url = `/uploads/${cleanFolder}/${storedFilename}`;

  await MediaAsset.create({
    url,
    publicId,
    provider: 'local',
    resourceType,
    mimeType: file.mimetype,
    bytes: file.size,
    originalName: file.originalname,
    folder: cleanFolder,
  });

  return {
    url,
    publicId,
    provider: 'local',
    resourceType,
    filename: file.originalname,
    mimeType: file.mimetype,
    bytes: file.size,
  };
}

export async function deleteUploadedFile(publicId: string): Promise<boolean> {
  if (!publicId) return false;

  const asset = await MediaAsset.findOne({ publicId });

  if (publicId.startsWith('local/')) {
    const relative = publicId.replace(/^local\//, '');
    const resolved = path.resolve(LOCAL_UPLOAD_DIR, relative);
    if (!resolved.startsWith(LOCAL_UPLOAD_DIR)) {
      logger.warn('Rejected path traversal deletion attempt', { publicId });
      return false;
    }
    try {
      await fs.unlink(resolved);
    } catch {
      // File may already be missing on disk
    }
    if (asset) {
      await asset.deleteOne();
    }
    return true;
  }

  if (isCloudinaryConfigured) {
    const resType = asset?.resourceType ?? 'image';
    await cloudinary.uploader.destroy(publicId, { resource_type: resType });
    if (asset) {
      await asset.deleteOne();
    }
    return true;
  }

  if (asset) {
    await asset.deleteOne();
  }
  return false;
}
