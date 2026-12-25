import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/fayomi_portfolio'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  PUBLIC_SITE_URL: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(16).default('dev_only_replace_this_jwt_secret_in_production_64chars'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_DOMAIN: z.string().optional(),
  ADMIN_SETUP_TOKEN: z.string().optional(),
  CLOUDINARY_URL: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_FOLDER: z.string().default('fayomi-portfolio'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.string().optional(),
  CONTACT_NOTIFY_EMAIL: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

if (env.NODE_ENV === 'production' && env.JWT_SECRET.startsWith('dev_only_')) {
  throw new Error('JWT_SECRET must be explicitly configured with a strong secret in production.');
}

function parseCloudinaryUrl(rawUrl?: string): {
  cloudName?: string;
  apiKey?: string;
  apiSecret?: string;
} {
  if (!rawUrl || !rawUrl.trim().startsWith('cloudinary://')) return {};
  try {
    const parsedUrl = new URL(rawUrl.trim());
    return {
      cloudName: decodeURIComponent(parsedUrl.hostname || ''),
      apiKey: decodeURIComponent(parsedUrl.username || ''),
      apiSecret: decodeURIComponent(parsedUrl.password || ''),
    };
  } catch {
    return {};
  }
}

const cloudinaryFromUrl = parseCloudinaryUrl(env.CLOUDINARY_URL);

export const cloudinaryCredentials = {
  cloudName: env.CLOUDINARY_CLOUD_NAME || cloudinaryFromUrl.cloudName || '',
  apiKey: env.CLOUDINARY_API_KEY || cloudinaryFromUrl.apiKey || '',
  apiSecret: env.CLOUDINARY_API_SECRET || cloudinaryFromUrl.apiSecret || '',
};

export const isCloudinaryConfigured = Boolean(
  cloudinaryCredentials.cloudName &&
    cloudinaryCredentials.apiKey &&
    cloudinaryCredentials.apiSecret,
);

export const allowedOrigins = env.CLIENT_URL.split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
