import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';
import { isValidObjectId } from '../utils/security.js';
import { allowedOrigins, env } from '../config/env.js';

export function validateObjectIdParam(paramName = 'id') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const val = req.params[paramName];
    if (!val || !isValidObjectId(val)) {
      next(new ApiError(400, `Identifiant invalide (${paramName}).`, undefined, 'INVALID_ID'));
      return;
    }
    next();
  };
}

/**
 * Extra defense-in-depth CSRF Origin verification for state-changing requests.
 * Allows requests without Origin (server-to-server, same-origin curl/tests).
 */
export function verifyMutationOrigin(req: Request, _res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  const normalized = origin.replace(/\/$/, '');
  const isAllowed =
    allowedOrigins.includes(normalized) ||
    (env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized));

  if (!isAllowed) {
    next(new ApiError(403, 'Origine de requête non autorisée (protection CSRF).', undefined, 'CSRF_BLOCKED'));
    return;
  }
  next();
}
