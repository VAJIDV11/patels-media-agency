import express from 'express';
import {
  changePassword,
  forgotPassword,
  getMe,
  login,
  logout,
  refreshAccessToken,
  register,
  resendOTP,
  resetPassword,
  updateProfile,
  verifyEmail,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  emailOnlyRules,
  loginRules,
  otpRules,
  registerRules,
  resetPasswordRules,
  validate,
} from '../utils/validators.js';

const router = express.Router();

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/verify-email', authLimiter, otpRules, validate, verifyEmail);
router.post('/resend-otp', authLimiter, emailOnlyRules, validate, resendOTP);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/refresh', refreshAccessToken);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, emailOnlyRules, validate, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPasswordRules, validate, resetPassword);

router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

export default router;
