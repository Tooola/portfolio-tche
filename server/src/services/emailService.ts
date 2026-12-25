import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { escapeHtml } from '../utils/security.js';

export function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export function isResendConfigured(): boolean {
  return Boolean(env.RESEND_API_KEY && env.RESEND_API_KEY.trim().startsWith('re_'));
}

export function isEmailConfigured(): boolean {
  return isResendConfigured() || isSmtpConfigured();
}

export function isTelegramConfigured(): boolean {
  return Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
}

async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const from = env.RESEND_FROM || env.SMTP_FROM || env.SMTP_USER || 'Portfolio FAYOMI <onboarding@resend.dev>';

  // 1. Prefer Resend HTTPS API (works reliably on Render Free where SMTP ports may be blocked)
  if (isResendConfigured()) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          html: params.html,
          ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        const body = await res.text().catch(() => '');
        logger.error('Resend API email failed', { status: res.status, body: body.slice(0, 300) });
        return false;
      }
      return true;
    } catch (err) {
      logger.error('Resend API email error', {
        message: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  }

  // 2. SMTP fallback (Nodemailer)
  if (isSmtpConfigured()) {
    try {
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
        from,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      });
      return true;
    } catch (err) {
      logger.error('SMTP email error', {
        message: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  }

  logger.warn('No email provider configured (RESEND_API_KEY or SMTP_*)');
  return false;
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<boolean> {
  const safeUrl = escapeHtml(resetUrl);
  return sendEmail({
    to,
    subject: 'Réinitialisation de votre mot de passe — CMS Portfolio FAYOMI',
    text: `Vous avez demandé la réinitialisation de votre mot de passe administrateur.\n\nOuvrez ce lien (valide 30 minutes) : ${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px; margin: 0 auto;">
        <h2 style="color: #071426;">Réinitialisation de mot de passe</h2>
        <p>Vous avez demandé la réinitialisation du mot de passe de votre espace d'administration CMS.</p>
        <p><a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#2563EB;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Réinitialiser mon mot de passe</a></p>
        <p style="font-size:13px;color:#64748b;">Ce lien expire dans 30 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.</p>
      </div>
    `,
  });
}

export async function sendAdminOtpEmail(
  to: string,
  code: string,
  adminName = 'Administrateur',
): Promise<boolean> {
  const safeCode = escapeHtml(code);
  const safeName = escapeHtml(adminName);

  return sendEmail({
    to,
    subject: `${code} — Code de vérification CMS Portfolio`,
    text: `Bonjour ${adminName},\n\nVotre code de vérification (2FA) pour accéder au CMS Portfolio est : ${code}\n\nCe code est valide pendant 10 minutes. Ne le partagez avec personne.\nSi vous n'êtes pas à l'origine de cette tentative de connexion, changez immédiatement votre mot de passe.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; background: #05080F; color: #F8FAFC; padding: 32px 24px; border-radius: 16px; max-width: 520px; margin: 0 auto;">
        <p style="font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #38BDF8; margin: 0 0 8px;">Sécurité CMS · Double authentification</p>
        <h2 style="margin: 0 0 16px; font-size: 22px;">Bonjour ${safeName},</h2>
        <p style="color: #CBD5E1; line-height: 1.6; margin: 0 0 24px;">Voici votre code de vérification à usage unique pour finaliser votre connexion à l'espace d'administration :</p>
        <div style="background: #071426; border: 1px solid rgba(56,189,248,0.35); border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 0.28em; color: #FFFFFF; font-family: monospace;">${safeCode}</span>
        </div>
        <p style="font-size: 13px; color: #94A3B8; line-height: 1.5; margin: 0;">Ce code expire dans <strong>10 minutes</strong>. Ne le partagez avec personne. Si vous n'avez pas initié cette connexion, modifiez votre mot de passe immédiatement.</p>
      </div>
    `,
  });
}

export async function sendContactNotificationEmail(params: {
  to: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replace(/\n/g, '<br />');
  const adminUrl = `${env.PUBLIC_SITE_URL.replace(/\/$/, '')}/admin/messages`;

  return sendEmail({
    to: params.to,
    replyTo: params.email,
    subject: `Nouveau message portfolio : ${params.subject.slice(0, 100)}`,
    text: `Nouveau message reçu sur votre portfolio !\n\nDe : ${params.name} <${params.email}>\nSujet : ${params.subject}\n\n${params.message}\n\nConsulter dans le CMS : ${adminUrl}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #0f172a; line-height: 1.6; max-width: 600px; margin: 0 auto;">
        <div style="background: #071426; color: #F8FAFC; padding: 20px 24px; border-radius: 12px 12px 0 0;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #38BDF8;">Portfolio FAYOMI · Contact</p>
          <h2 style="margin: 6px 0 0; font-size: 19px;">${safeSubject}</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: 0; padding: 24px; border-radius: 0 0 12px 12px;">
          <p style="margin: 0 0 12px;"><strong>De :</strong> ${safeName} (&lt;${safeEmail}&gt;)</p>
          <div style="background: #f8fafc; border-left: 3px solid #2563EB; padding: 14px 16px; border-radius: 6px; margin-bottom: 20px;">
            ${safeMessage}
          </div>
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#2563EB;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">Ouvrir la boîte de réception CMS</a>
        </div>
      </div>
    `,
  });
}

export async function sendTelegramContactAlert(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  if (!isTelegramConfigured()) return false;

  const text = [
    '📩 Nouveau message — Portfolio FAYOMI',
    `👤 ${params.name} (${params.email})`,
    `📌 ${params.subject}`,
    '',
    params.message.slice(0, 1200),
  ].join('\n');

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}
