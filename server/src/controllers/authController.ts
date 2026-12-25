import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { Admin } from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, getCookieOptions, signAuthToken } from '../middlewares/auth.js';
import { env } from '../config/env.js';
import { isSmtpConfigured, sendPasswordResetEmail } from '../services/emailService.js';
import { logger } from '../utils/logger.js';

export const getSetupStatus = asyncHandler(async (_req: Request, res: Response) => {
  const count = await Admin.countDocuments();
  res.json({
    success: true,
    data: {
      needsSetup: count === 0,
      setupTokenRequired: Boolean(env.ADMIN_SETUP_TOKEN),
      smtpConfigured: isSmtpConfigured(),
    },
  });
});

export const setupFirstAdmin = asyncHandler(async (req: Request, res: Response) => {
  const existingCount = await Admin.countDocuments();
  if (existingCount > 0) {
    throw new ApiError(
      403,
      'Un compte administrateur existe déjà. La configuration initiale est désactivée.',
    );
  }

  const { name, email, password, setupToken } = req.body as {
    name: string;
    email: string;
    password: string;
    setupToken?: string;
  };

  if (env.ADMIN_SETUP_TOKEN) {
    if (!setupToken || setupToken !== env.ADMIN_SETUP_TOKEN) {
      throw new ApiError(403, 'Jeton d’initialisation administrateur invalide.');
    }
  } else if (env.NODE_ENV === 'production') {
    throw new ApiError(
      403,
      'ADMIN_SETUP_TOKEN doit être défini en production pour créer le premier compte via le web (ou utilisez npm run create-admin).',
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await Admin.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: 'superadmin',
    isActive: true,
    lastLoginAt: new Date(),
  });

  const token = signAuthToken(admin);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  logger.info('First admin account created', { email: admin.email });

  res.status(201).json({
    success: true,
    message: 'Compte administrateur créé avec succès.',
    data: {
      admin: admin.toJSON(),
      token,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!admin || !admin.isActive) {
    throw new ApiError(401, 'Identifiants invalides.');
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Identifiants invalides.');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAuthToken(admin);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  res.json({
    success: true,
    message: 'Connexion réussie.',
    data: {
      admin: admin.toJSON(),
      token,
    },
  });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getCookieOptions(),
    maxAge: 0,
  });
  res.json({
    success: true,
    message: 'Déconnexion réussie.',
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      admin: req.admin?.toJSON(),
    },
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  const admin = await Admin.findOne({ email: email.toLowerCase(), isActive: true }).select(
    '+resetPasswordTokenHash +resetPasswordExpiresAt',
  );

  let devResetToken: string | undefined;

  if (admin) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');

    admin.resetPasswordTokenHash = hashed;
    admin.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await admin.save();

    const origin = env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '');
    const resetUrl = `${origin}/admin/reset-password?token=${rawToken}`;

    const sent = await sendPasswordResetEmail(admin.email, resetUrl);
    if (!sent && env.NODE_ENV !== 'production') {
      logger.warn('DEV reset password URL generated', { resetUrl });
      devResetToken = rawToken;
    }
  }

  res.json({
    success: true,
    message:
      'Si un compte correspond à cette adresse e-mail, des instructions de réinitialisation ont été générées.',
    ...(devResetToken && env.NODE_ENV !== 'production' ? { devResetToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body as { token: string; password: string };
  const hashed = crypto.createHash('sha256').update(token).digest('hex');

  const admin = await Admin.findOne({
    resetPasswordTokenHash: hashed,
    resetPasswordExpiresAt: { $gt: new Date() },
    isActive: true,
  }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!admin) {
    throw new ApiError(400, 'Lien de réinitialisation invalide ou expiré.');
  }

  admin.passwordHash = await bcrypt.hash(password, 12);
  admin.resetPasswordTokenHash = undefined;
  admin.resetPasswordExpiresAt = undefined;
  await admin.save();

  res.json({
    success: true,
    message: 'Mot de passe mis à jour avec succès. Vous pouvez vous connecter.',
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const admin = await Admin.findById(req.admin?._id).select('+passwordHash');
  if (!admin) {
    throw new ApiError(404, 'Compte introuvable.');
  }

  const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Le mot de passe actuel est incorrect.');
  }

  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();

  res.json({
    success: true,
    message: 'Votre mot de passe a été modifié avec succès.',
  });
});
