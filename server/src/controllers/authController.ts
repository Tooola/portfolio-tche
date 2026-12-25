import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { Admin } from '../models/Admin.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, getCookieOptions, signAuthToken } from '../middlewares/auth.js';
import { env } from '../config/env.js';
import {
  isEmailConfigured,
  sendAdminOtpEmail,
  sendPasswordResetEmail,
} from '../services/emailService.js';
import { recordAuditLog } from '../services/auditService.js';
import { logger } from '../utils/logger.js';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

function hashSecret(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex');
}

function constantTimeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - 2))}@${domain}`;
}

function signOtpChallengeToken(adminId: string): string {
  return jwt.sign({ sub: adminId, scope: 'otp_pending' }, env.JWT_SECRET, { expiresIn: '10m' });
}

function verifyOtpChallengeToken(token: string): string {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub?: string; scope?: string };
    if (!decoded.sub || decoded.scope !== 'otp_pending') {
      throw new ApiError(401, 'Session de vérification invalide.');
    }
    return decoded.sub;
  } catch {
    throw new ApiError(401, 'Session de vérification expirée. Veuillez vous reconnecter.');
  }
}

function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export const getSetupStatus = asyncHandler(async (_req: Request, res: Response) => {
  const count = await Admin.countDocuments();
  res.json({
    success: true,
    data: {
      needsSetup: count === 0,
      setupTokenRequired: Boolean(env.ADMIN_SETUP_TOKEN),
      smtpConfigured: isEmailConfigured(),
      emailConfigured: isEmailConfigured(),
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
    otpEnabled: false,
    lastLoginAt: new Date(),
  });

  const token = signAuthToken(admin);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'LOGIN_SUCCESS',
    details: 'Création du premier compte administrateur',
  });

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

  const admin = await Admin.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash +failedLoginAttempts +lockedUntil +otpCodeHash +otpExpiresAt +otpAttempts +otpLastSentAt',
  );

  if (!admin || !admin.isActive) {
    await recordAuditLog({
      req,
      email,
      action: 'LOGIN_FAILED',
      status: 'warning',
      details: 'Compte introuvable ou désactivé',
    });
    throw new ApiError(401, 'Identifiants invalides.');
  }

  if (admin.lockedUntil && admin.lockedUntil > new Date()) {
    const minsLeft = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / 60000);
    await recordAuditLog({
      req,
      adminId: String(admin._id),
      email: admin.email,
      action: 'LOGIN_LOCKED',
      status: 'danger',
      details: `Compte temporairement verrouillé (${minsLeft} min restantes)`,
    });
    throw new ApiError(
      423,
      `Compte temporairement verrouillé après trop de tentatives. Réessayez dans ${minsLeft} minute(s).`,
    );
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    admin.failedLoginAttempts = (admin.failedLoginAttempts || 0) + 1;
    if (admin.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      admin.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      admin.failedLoginAttempts = 0;
    }
    await admin.save();

    await recordAuditLog({
      req,
      adminId: String(admin._id),
      email: admin.email,
      action: admin.lockedUntil ? 'LOGIN_LOCKED' : 'LOGIN_FAILED',
      status: admin.lockedUntil ? 'danger' : 'warning',
      details: admin.lockedUntil ? 'Verrouillé après 5 échecs' : 'Mot de passe incorrect',
    });

    throw new ApiError(401, 'Identifiants invalides.');
  }

  // Password valid -> reset lockout counters
  admin.failedLoginAttempts = 0;
  admin.lockedUntil = null;

  // Step 2: Email OTP 2FA when enabled and an email provider is configured
  if (admin.otpEnabled && isEmailConfigured()) {
    const otp = generateNumericOtp();
    admin.otpCodeHash = hashSecret(otp);
    admin.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
    admin.otpAttempts = 0;
    admin.otpLastSentAt = new Date();
    await admin.save();

    const sent = await sendAdminOtpEmail(admin.email, otp, admin.name);
    if (!sent) {
      throw new ApiError(
        502,
        'Impossible d’envoyer le code de vérification par e-mail pour le moment. Vérifiez votre configuration Resend/SMTP.',
      );
    }

    await recordAuditLog({
      req,
      adminId: String(admin._id),
      email: admin.email,
      action: 'OTP_SENT',
      details: 'Code OTP 2FA envoyé par e-mail',
    });

    res.json({
      success: true,
      message: 'Un code de vérification à 6 chiffres a été envoyé à votre adresse e-mail.',
      data: {
        requiresOtp: true,
        challengeToken: signOtpChallengeToken(String(admin._id)),
        maskedEmail: maskEmail(admin.email),
      },
    });
    return;
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAuthToken(admin);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'LOGIN_SUCCESS',
    details: 'Connexion administrateur réussie',
  });

  res.json({
    success: true,
    message: 'Connexion réussie.',
    data: {
      admin: admin.toJSON(),
      token,
    },
  });
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const { challengeToken, code } = req.body as { challengeToken: string; code: string };
  const adminId = verifyOtpChallengeToken(challengeToken);

  const admin = await Admin.findById(adminId).select(
    '+otpCodeHash +otpExpiresAt +otpAttempts',
  );
  if (!admin || !admin.isActive) {
    throw new ApiError(401, 'Compte introuvable ou désactivé.');
  }

  if (!admin.otpCodeHash || !admin.otpExpiresAt || admin.otpExpiresAt < new Date()) {
    throw new ApiError(401, 'Le code OTP a expiré. Demandez un nouveau code.');
  }

  if ((admin.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
    admin.otpCodeHash = undefined;
    admin.otpExpiresAt = undefined;
    await admin.save();
    await recordAuditLog({
      req,
      adminId: String(admin._id),
      email: admin.email,
      action: 'OTP_FAILED',
      status: 'danger',
      details: 'Nombre maximal de tentatives OTP atteint',
    });
    throw new ApiError(429, 'Trop de tentatives invalides. Veuillez vous reconnecter.');
  }

  const submittedHash = hashSecret(code.trim());
  if (!constantTimeEqualHex(submittedHash, admin.otpCodeHash)) {
    admin.otpAttempts = (admin.otpAttempts || 0) + 1;
    await admin.save();
    await recordAuditLog({
      req,
      adminId: String(admin._id),
      email: admin.email,
      action: 'OTP_FAILED',
      status: 'warning',
      details: `Code OTP incorrect (tentative ${admin.otpAttempts}/${OTP_MAX_ATTEMPTS})`,
    });
    throw new ApiError(401, 'Code de vérification incorrect.');
  }

  // Valid OTP -> clear OTP fields and create real session cookie
  admin.otpCodeHash = undefined;
  admin.otpExpiresAt = undefined;
  admin.otpAttempts = 0;
  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAuthToken(admin);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'OTP_VERIFIED',
    details: 'Connexion 2FA validée avec succès',
  });

  res.json({
    success: true,
    message: 'Vérification réussie. Connexion effectuée.',
    data: {
      admin: admin.toJSON(),
      token,
    },
  });
});

export const resendOtp = asyncHandler(async (req: Request, res: Response) => {
  const { challengeToken } = req.body as { challengeToken: string };
  const adminId = verifyOtpChallengeToken(challengeToken);

  const admin = await Admin.findById(adminId).select('+otpLastSentAt +otpCodeHash +otpExpiresAt +otpAttempts');
  if (!admin || !admin.isActive) {
    throw new ApiError(401, 'Compte introuvable.');
  }

  if (
    admin.otpLastSentAt &&
    Date.now() - admin.otpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
  ) {
    const waitSec = Math.ceil(
      (OTP_RESEND_COOLDOWN_MS - (Date.now() - admin.otpLastSentAt.getTime())) / 1000,
    );
    throw new ApiError(429, `Veuillez patienter ${waitSec}s avant de demander un nouveau code.`);
  }

  const otp = generateNumericOtp();
  admin.otpCodeHash = hashSecret(otp);
  admin.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  admin.otpAttempts = 0;
  admin.otpLastSentAt = new Date();
  await admin.save();

  const sent = await sendAdminOtpEmail(admin.email, otp, admin.name);
  if (!sent) {
    throw new ApiError(502, 'Échec de l’envoi du code OTP.');
  }

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'OTP_SENT',
    details: 'Code OTP renvoyé',
  });

  res.json({
    success: true,
    message: 'Un nouveau code de vérification a été envoyé.',
  });
});

export const toggleOtp = asyncHandler(async (req: Request, res: Response) => {
  const { enabled, currentPassword } = req.body as { enabled: boolean; currentPassword: string };

  const admin = await Admin.findById(req.admin?._id).select('+passwordHash');
  if (!admin) throw new ApiError(404, 'Compte introuvable.');

  const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Mot de passe actuel incorrect.');
  }

  if (enabled && !isEmailConfigured()) {
    throw new ApiError(
      400,
      'Configurez d’abord RESEND_API_KEY (recommandé sur Render) ou SMTP_* côté serveur avant d’activer la double authentification par e-mail.',
    );
  }

  admin.otpEnabled = enabled;
  await admin.save();

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'OTP_TOGGLED',
    details: enabled ? 'Double authentification OTP activée' : 'Double authentification OTP désactivée',
  });

  res.json({
    success: true,
    message: enabled
      ? 'Double authentification par e-mail (OTP) activée.'
      : 'Double authentification par e-mail désactivée.',
    data: { admin: admin.toJSON() },
  });
});

export const getAuditLogs = asyncHandler(async (_req: Request, res: Response) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(40).lean();
  res.json({
    success: true,
    data: {
      logs,
      emailConfigured: isEmailConfigured(),
    },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getCookieOptions(),
    maxAge: 0,
  });
  await recordAuditLog({
    req,
    action: 'LOGOUT',
    details: 'Déconnexion',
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
      emailConfigured: isEmailConfigured(),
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
    admin.resetPasswordTokenHash = hashSecret(rawToken);
    admin.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await admin.save();

    const origin = env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '');
    const resetUrl = `${origin}/admin/reset-password?token=${rawToken}`;

    const sent = await sendPasswordResetEmail(admin.email, resetUrl);
    await recordAuditLog({
      req,
      adminId: String(admin._id),
      email: admin.email,
      action: 'PASSWORD_RESET_REQUESTED',
      details: sent ? 'E-mail de réinitialisation envoyé' : 'Aucun fournisseur e-mail configuré',
    });

    if (!sent && env.NODE_ENV === 'development') {
      logger.warn('DEV reset password URL generated', { resetUrl });
      devResetToken = rawToken;
    }
  }

  res.json({
    success: true,
    message:
      'Si un compte correspond à cette adresse e-mail, des instructions de réinitialisation ont été générées.',
    ...(devResetToken && env.NODE_ENV === 'development' ? { devResetToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body as { token: string; password: string };
  const hashed = hashSecret(token);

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
  admin.failedLoginAttempts = 0;
  admin.lockedUntil = null;
  await admin.save();

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'PASSWORD_RESET_COMPLETED',
    details: 'Mot de passe réinitialisé avec succès',
  });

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

  await recordAuditLog({
    req,
    adminId: String(admin._id),
    email: admin.email,
    action: 'PASSWORD_CHANGED',
    details: 'Mot de passe modifié depuis le CMS',
  });

  res.json({
    success: true,
    message: 'Votre mot de passe a été modifié avec succès.',
  });
});
