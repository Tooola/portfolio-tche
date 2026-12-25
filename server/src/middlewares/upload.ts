import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const ALLOWED_DOCUMENT_MIME = new Set(['application/pdf']);

const storage = multer.memoryStorage();

export const uploadImage = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      cb(
        new ApiError(
          400,
          'Format d’image non supporté. Formats autorisés : JPEG, PNG, WebP, GIF, AVIF.',
        ),
      );
      return;
    }
    cb(null, true);
  },
});

export const uploadDocument = multer({
  storage,
  limits: {
    fileSize: 12 * 1024 * 1024, // 12 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_DOCUMENT_MIME.has(file.mimetype)) {
      cb(new ApiError(400, 'Seuls les fichiers PDF sont autorisés pour le CV.'));
      return;
    }
    cb(null, true);
  },
});
