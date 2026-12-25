import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  getAuditLogs,
  getMe,
  getSetupStatus,
  login,
  logout,
  resendOtp,
  resetPassword,
  setupFirstAdmin,
  toggleOtp,
  verifyOtp,
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimit.js';
import { validateBody } from '../middlewares/validate.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resendOtpSchema,
  resetPasswordSchema,
  setupAdminSchema,
  toggleOtpSchema,
  verifyOtpSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/setup-status', getSetupStatus);
router.post('/setup', authLimiter, validateBody(setupAdminSchema), setupFirstAdmin);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/verify-otp', authLimiter, validateBody(verifyOtpSchema), verifyOtp);
router.post('/resend-otp', authLimiter, validateBody(resendOtpSchema), resendOtp);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);
router.get('/me', requireAuth, getMe);
router.post('/change-password', requireAuth, validateBody(changePasswordSchema), changePassword);
router.patch('/otp', requireAuth, validateBody(toggleOtpSchema), toggleOtp);
router.get('/audit-logs', requireAuth, getAuditLogs);

export default router;
