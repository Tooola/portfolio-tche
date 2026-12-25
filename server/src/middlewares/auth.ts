import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin, type IAdmin } from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';

export const AUTH_COOKIE_NAME = 'fayomi_cms_token';

export interface AuthTokenPayload {
  sub: string;
  role: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      admin?: IAdmin;
    }
  }
}

export function signAuthToken(admin: IAdmin): string {
  const payload: AuthTokenPayload = {
    sub: String(admin._id),
    role: admin.role,
    email: admin.email,
  };
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    let token: string | undefined = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.slice(7).trim();
      }
    }

    if (!token) {
      throw new ApiError(401, 'Authentification requise pour accéder à cette ressource.');
    }

    let decoded: AuthTokenPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    } catch {
      throw new ApiError(401, 'Session invalide ou expirée. Veuillez vous reconnecter.');
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin || !admin.isActive) {
      throw new ApiError(401, 'Compte administrateur introuvable ou désactivé.');
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}
