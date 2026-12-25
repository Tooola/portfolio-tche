import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  getMe,
  getSetupStatus,
  login,
  logout,
  resetPassword,
  setupFirstAdmin,
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimit.js';
import { validateBody } from '../middlewares/validate.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  setupAdminSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/setup-status', getSetupStatus);
router.post('/setup', authLimiter, validateBody(setupAdminSchema), setupFirstAdmin);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);
router.get('/me', requireAuth, getMe);
router.post('/change-password', requireAuth, validateBody(changePasswordSchema), changePassword);

export default router;
