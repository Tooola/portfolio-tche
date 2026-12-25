import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route introuvable : ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  let statusCode = 500;
  let message = 'Une erreur interne est survenue.';
  let details: unknown;
  let code: string | undefined;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
    code = err.code;
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Fichier trop volumineux. Taille maximale autorisée dépassée.'
        : `Erreur lors du transfert du fichier : ${err.message}`;
    code = err.code;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Données invalides selon le schéma de la base de données.';
    details = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, v.message]),
    );
    code = 'MONGOOSE_VALIDATION_ERROR';
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Identifiant invalide (${err.path}).`;
    code = 'INVALID_OBJECT_ID';
  } else if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: number }).code === 11000
  ) {
    statusCode = 409;
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const field = keyValue ? Object.keys(keyValue)[0] : 'champ';
    message = `Une entrée avec cette valeur de « ${field} » existe déjà.`;
    code = 'DUPLICATE_KEY';
  } else if (err instanceof Error) {
    message = env.NODE_ENV === 'production' ? message : err.message;
  } else if (typeof err === 'object' && err !== null && 'message' in err) {
    const rawMsg = String((err as { message: unknown }).message);
    message = env.NODE_ENV === 'production' ? message : rawMsg;
  }

  if (statusCode >= 500) {
    const errMsg =
      err instanceof Error
        ? err.message
        : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : String(err);
    logger.error('Unhandled server error', {
      method: req.method,
      path: req.originalUrl,
      error: errMsg,
      stack: err instanceof Error ? err.stack : undefined,
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(code ? { code } : {}),
    ...(details ? { details } : {}),
  });
}
