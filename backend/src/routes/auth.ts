import { Router, Request, Response, NextFunction } from 'express';
import {
  signUp,
  signIn,
  signOut,
  signOutAll,
  refreshAccessToken,
  getUserById,
  updateUser,
  changePassword,
  requestPasswordReset,
  resetPassword,
  AuthError,
} from '../services/auth.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

/**
 * POST /auth/signup
 * Register a new user
 */
router.post('/signup', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, ...metadata } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'MISSING_FIELDS',
      });
    }
    
    const result = await signUp(email, password, metadata);
    
    res.status(201).json({
      user: result.user,
      access_token: result.tokens.accessToken,
      refresh_token: result.tokens.refreshToken,
      expires_in: result.tokens.expiresIn,
      token_type: result.tokens.tokenType,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * POST /auth/signin
 * Sign in with email and password
 */
router.post('/signin', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'MISSING_FIELDS',
      });
    }
    
    const result = await signIn(email, password, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    
    res.json({
      user: result.user,
      access_token: result.tokens.accessToken,
      refresh_token: result.tokens.refreshToken,
      expires_in: result.tokens.expiresIn,
      token_type: result.tokens.tokenType,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * POST /auth/signout
 * Sign out (invalidate refresh token)
 */
router.post('/signout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refresh_token } = req.body;
    
    if (refresh_token) {
      await signOut(refresh_token);
    }
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /auth/signout-all
 * Sign out from all devices
 */
router.post('/signout-all', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await signOutAll(req.user!.userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /auth/refresh
 * Refresh access token
 */
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refresh_token } = req.body;
    
    if (!refresh_token) {
      return res.status(400).json({
        error: 'Refresh token is required',
        code: 'MISSING_TOKEN',
      });
    }
    
    const tokens = await refreshAccessToken(refresh_token);
    
    res.json({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
      expires_in: tokens.expiresIn,
      token_type: tokens.tokenType,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * GET /auth/user
 * Get current user
 */
router.get('/user', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await getUserById(req.user!.userId);
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND',
      });
    }
    
    res.json(user);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /auth/user
 * Update current user profile
 */
router.put('/user', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, avatarUrl, metadata } = req.body;
    
    const user = await updateUser(req.user!.userId, {
      fullName,
      avatarUrl,
      metadata,
    });
    
    res.json(user);
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * POST /auth/change-password
 * Change password
 */
router.post('/change-password', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Current password and new password are required',
        code: 'MISSING_FIELDS',
      });
    }
    
    await changePassword(req.user!.userId, currentPassword, newPassword);
    
    res.json({ success: true, message: 'Password changed. Please sign in again.' });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * POST /auth/recover
 * Request password reset
 */
router.post('/recover', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        error: 'Email is required',
        code: 'MISSING_EMAIL',
      });
    }
    
    const resetToken = await requestPasswordReset(email);
    
    // In production, send this token via email
    // For development, we return it (don't do this in production!)
    if (process.env.NODE_ENV === 'development') {
      res.json({ 
        success: true, 
        message: 'Password reset requested',
        // DEV ONLY - remove in production!
        _devResetToken: resetToken,
      });
    } else {
      res.json({ 
        success: true, 
        message: 'If an account exists, a reset email has been sent',
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * POST /auth/reset-password
 * Reset password with token
 */
router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, token, newPassword } = req.body;
    
    if (!email || !token || !newPassword) {
      return res.status(400).json({
        error: 'Email, token, and new password are required',
        code: 'MISSING_FIELDS',
      });
    }
    
    await resetPassword(email, token, newPassword);
    
    res.json({ success: true, message: 'Password reset successful. Please sign in.' });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

export { router as authRouter };
