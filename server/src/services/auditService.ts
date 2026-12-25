import crypto from 'node:crypto';
import type { Request } from 'express';
import { AuditLog, type AuditAction } from '../models/AuditLog.js';
import { extractClientIp } from './analyticsService.js';

export async function recordAuditLog(params: {
  req?: Request;
  adminId?: string | null;
  email?: string;
  action: AuditAction;
  status?: 'success' | 'warning' | 'danger';
  details?: string;
}): Promise<void> {
  try {
    const rawIp = params.req ? extractClientIp(params.req) : '';
    const ipHash = rawIp
      ? crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 16)
      : '';
    const userAgent = params.req
      ? String(params.req.headers['user-agent'] || '').slice(0, 240)
      : '';

    await AuditLog.create({
      adminId: params.adminId || null,
      email: (params.email || '').toLowerCase(),
      action: params.action,
      status: params.status || 'success',
      details: (params.details || '').slice(0, 400),
      ipHash,
      userAgent,
    });
  } catch {
    // Audit logging must never crash the primary flow
  }
}
