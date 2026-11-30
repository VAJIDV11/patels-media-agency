import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { generateAccessToken, sendTokenCookies } from '../utils/generateToken.js';
import { buildEmailTemplate, sendEmail } from '../utils/sendEmail.js';

/**
 * Send OTP verification email to user.
 */
const dispatchVerifyEmail = async (user, otp) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DEV OTP] ${user.email}: ${otp}`);
  }
  const html = buildEmailTemplate({
    title: 'Verify Your Email Address',
    bodyHtml: `
      <p>Hi ${user.name},</p>
      <p>Welcome to <strong>${process.env.AGENCY_NAME || "Patel's Media"}</strong>! Use the 6-digit OTP below to verify your email:</p>
      <div style="font-size:28px; font-weight:700; letter-spacing:6px; color:#f59e0b; background:#0a0a0a; padding:16px; text-align:center; border-radius:8px; margin:20px 0;">
        ${otp}
      </div>
      <p>This code expires in <strong>10 minutes</strong>.</p>
    `,
  });

  await sendEmail({
    to: user.email,
    subject: `${process.env.AGENCY_NAME || "Patel's Media"} — Email Verification OTP`,
    html,
  });
};

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, businessName } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      if (!existing.isEmailVerified) {
        const otp = existing.createEmailVerifyOTP();
        existing.name = name;
        existing.password = password;
        existing.phone = phone || existing.phone;
        existing.businessName = businessName || existing.businessName;
        await existing.save();
        dispatchVerifyEmail(existing, otp).catch((err) =>
          console.error('Verify email error:', err.message)
        );
        return res.status(200).json({
          success: true,
          message: 'Verification OTP sent! Please check your inbox (and Spam folder).',
          email: existing.email,
        });
      }
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const user = new User({
      name,
      email,
      password,
      phone: phone || '',
      businessName: businessName || '',
      role: 'user',
    });

    const otp = user.createEmailVerifyOTP();
    await user.save();

    dispatchVerifyEmail(user, otp).catch((err) =>
      console.error('Verify email error:', err.message)
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email for the 6-digit verification OTP.',
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-email
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    const user = await User.findOne({
      email,
      emailVerifyOTP: hashedOTP,
      otpExpiry: { $gt: Date.now() },
    }).select('+emailVerifyOTP +otpExpiry');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification OTP',
      });
    }

    user.isEmailVerified = true;
    user.emailVerifyOTP = undefined;
    user.otpExpiry = undefined;
    user.lastLogin = new Date();
    await user.save();

    sendTokenCookies(res, user, 200, 'Email verified successfully!');
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/resend-otp
export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with that email' });
    }
    if (user.isEmailVerified) {
      return res.status(400).json({ success: false, message: 'Email is already verified' });
    }

    const otp = user.createEmailVerifyOTP();
    await user.save();
    await dispatchVerifyEmail(user, otp);

    res.status(200).json({
      success: true,
      message: 'A new verification OTP has been sent to your email.',
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact support.',
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        message: 'Please verify your email before logging in.',
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    sendTokenCookies(res, user, 200, 'Logged in successfully');
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/refresh
export const refreshAccessToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User not found or inactive' });
    }

    const newAccessToken = generateAccessToken(user._id, user.role);
    const isProd = process.env.NODE_ENV === 'production';

    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({ success: true, message: 'Token refreshed' });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

// POST /api/auth/logout
export const logout = (_req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  };

  res.clearCookie('accessToken', cookieOpts);
  res.clearCookie('refreshToken', cookieOpts);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists for this email, a reset link has been sent.',
      });
    }

    const rawToken = user.createResetToken();
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

    const html = buildEmailTemplate({
      title: 'Password Reset Request',
      bodyHtml: `
        <p>Hi ${user.name},</p>
        <p>You requested a password reset. Click the button below to set a new password:</p>
        <p style="text-align:center; margin:24px 0;">
          <a href="${resetUrl}" style="background:#f59e0b; color:#0a0a0a; font-weight:700; padding:12px 24px; border-radius:8px; text-decoration:none; display:inline-block;">
            Reset Password
          </a>
        </p>
        <p>This link expires in <strong>1 hour</strong>. If you didn&apos;t request this, ignore this email.</p>
      `,
    });

    await sendEmail({
      to: user.email,
      subject: `${process.env.AGENCY_NAME || "Patel's Media"} — Password Reset`,
      html,
    });

    res.status(200).json({
      success: true,
      message: 'If an account exists for this email, a reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password/:token
export const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetToken: hashedToken,
      resetExpiry: { $gt: Date.now() },
    }).select('+resetToken +resetExpiry');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token',
      });
    }

    user.password = req.body.password;
    user.resetToken = undefined;
    user.resetExpiry = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful! You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      avatar: req.user.avatar,
      role: req.user.role,
      teamTitle: req.user.teamTitle,
      businessName: req.user.businessName,
      bio: req.user.bio,
      isEmailVerified: req.user.isEmailVerified,
      createdAt: req.user.createdAt,
    },
  });
};

// PUT /api/auth/update-profile
export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'businessName', 'bio', 'avatar'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/change-password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    sendTokenCookies(res, user, 200, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};
