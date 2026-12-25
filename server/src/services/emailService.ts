import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<boolean> {
  if (!isSmtpConfigured()) {
    logger.warn('SMTP not configured — password reset email not sent externally', { to });
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM || env.SMTP_USER,
    to,
    subject: 'Réinitialisation de votre mot de passe — CMS Portfolio FAYOMI',
    text: `Vous avez demandé la réinitialisation de votre mot de passe administrateur.\n\nOuvrez ce lien (valide 30 minutes) : ${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #0f172a; line-height: 1.6;">
        <h2>Réinitialisation de mot de passe</h2>
        <p>Vous avez demandé la réinitialisation du mot de passe de votre espace d'administration CMS.</p>
        <p><a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#2563EB;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Réinitialiser mon mot de passe</a></p>
        <p style="font-size:13px;color:#64748b;">Ce lien expire dans 30 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.</p>
      </div>
    `,
  });

  return true;
}
