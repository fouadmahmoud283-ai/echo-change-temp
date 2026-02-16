import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../lib/prisma.js';

// Auth configuration
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || crypto.randomBytes(32).toString('hex');
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';
const BCRYPT_ROUNDS = 12;

// Warn if using auto-generated secrets (development only)
if (!process.env.JWT_SECRET) {
  console.warn('⚠️  JWT_SECRET not set - using auto-generated secret. Set JWT_SECRET in production!');
}

export interface TokenPayload {
  userId: string;
  email: string;
  type: 'access' | 'refresh';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface UserPublic {
  id: string;
  email: string;
  emailVerified: boolean;
  fullName: string | null;
  avatarUrl: string | null;
  metadata: any;
  createdAt: Date;
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate access and refresh tokens
 */
export function generateTokens(userId: string, email: string): AuthTokens {
  const accessToken = jwt.sign(
    { userId, email, type: 'access' } as TokenPayload,
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
  
  const refreshToken = jwt.sign(
    { userId, email, type: 'refresh' } as TokenPayload,
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );
  
  // Calculate expiry in seconds
  const decoded = jwt.decode(accessToken) as jwt.JwtPayload;
  const expiresIn = decoded.exp ? decoded.exp - Math.floor(Date.now() / 1000) : 900;
  
  return {
    accessToken,
    refreshToken,
    expiresIn,
    tokenType: 'Bearer',
  };
}

/**
 * Verify an access token
 */
export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    if (payload.type !== 'access') return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Verify a refresh token
 */
export function verifyRefreshToken(token: string): TokenPayload | null {
  try {
    const payload = jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
    if (payload.type !== 'refresh') return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Strip sensitive fields from user object
 */
export function toPublicUser(user: any): UserPublic {
  return {
    id: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    metadata: user.metadata,
    createdAt: user.createdAt,
  };
}

/**
 * Sign up a new user
 */
export async function signUp(
  email: string,
  password: string,
  metadata?: { fullName?: string; [key: string]: any }
): Promise<{ user: UserPublic; tokens: AuthTokens }> {
  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AuthError('User already exists', 'USER_EXISTS', 409);
  }
  
  // Validate password strength
  if (password.length < 8) {
    throw new AuthError('Password must be at least 8 characters', 'WEAK_PASSWORD', 400);
  }
  
  // Create user
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase().trim(),
      passwordHash,
      fullName: metadata?.fullName,
      metadata: metadata || {},
    },
  });
  
  // Auto-create profile if the profiles table exists (for Supabase-migrated schemas)
  // This ensures FK constraints on tables referencing profiles.id work correctly
  try {
    if ((prisma as any).profiles) {
      // Try to create profile with common field patterns
      // Different Supabase schemas may have different profile structures
      await (prisma as any).profiles.create({
        data: {
          id: user.id,                              // Primary key (same as user id for simple FK)
          user_id: user.id,                         // Foreign key to users table
          name: metadata?.fullName || user.email,   // Display name
          created_at: new Date(),
          updated_at: new Date(),
        },
      });
      console.log('Created profile for user:', user.id);
    }
  } catch (profileError: any) {
    // If profile creation fails due to schema mismatch, try alternative field names
    try {
      if ((prisma as any).profiles) {
        await (prisma as any).profiles.create({
          data: {
            user_id: user.id,
            email: user.email,
            full_name: metadata?.fullName || null,
            created_at: new Date(),
            updated_at: new Date(),
          },
        });
        console.log('Created profile (alt schema) for user:', user.id);
      }
    } catch (altError) {
      // Profile creation is optional - log but don't fail signup
      console.warn('Could not create profile:', profileError.message || profileError);
    }
  }
  
  // Generate tokens
  const tokens = generateTokens(user.id, user.email);
  
  // Store refresh token
  await storeRefreshToken(user.id, tokens.refreshToken);
  
  return {
    user: toPublicUser(user),
    tokens,
  };
}

/**
 * Sign in with email and password
 */
export async function signIn(
  email: string,
  password: string,
  deviceInfo?: { userAgent?: string; ipAddress?: string }
): Promise<{ user: UserPublic; tokens: AuthTokens }> {
  // Find user
  const user = await prisma.user.findUnique({ 
    where: { email: email.toLowerCase().trim() } 
  });
  
  if (!user) {
    throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS', 401);
  }
  
  // Verify password
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS', 401);
  }
  
  // Update last sign in
  await prisma.user.update({
    where: { id: user.id },
    data: { lastSignInAt: new Date() },
  });
  
  // Generate tokens
  const tokens = generateTokens(user.id, user.email);
  
  // Store refresh token with device info
  await storeRefreshToken(user.id, tokens.refreshToken, deviceInfo);
  
  return {
    user: toPublicUser(user),
    tokens,
  };
}

/**
 * Sign out (invalidate refresh token)
 */
export async function signOut(refreshToken: string): Promise<void> {
  await prisma.refreshToken.deleteMany({
    where: { token: refreshToken },
  });
}

/**
 * Sign out from all devices
 */
export async function signOutAll(userId: string): Promise<void> {
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<AuthTokens> {
  // Verify refresh token
  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    throw new AuthError('Invalid refresh token', 'INVALID_TOKEN', 401);
  }
  
  // Check if refresh token exists in database (not revoked)
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true },
  });
  
  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new AuthError('Refresh token expired or revoked', 'TOKEN_EXPIRED', 401);
  }
  
  // Generate new tokens
  const tokens = generateTokens(storedToken.userId, storedToken.user.email);
  
  // Replace old refresh token with new one (rotation)
  await prisma.refreshToken.delete({ where: { id: storedToken.id } });
  await storeRefreshToken(storedToken.userId, tokens.refreshToken, {
    userAgent: storedToken.userAgent || undefined,
    ipAddress: storedToken.ipAddress || undefined,
  });
  
  return tokens;
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<UserPublic | null> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user ? toPublicUser(user) : null;
}

/**
 * Update user profile
 */
export async function updateUser(
  userId: string,
  data: { fullName?: string; avatarUrl?: string; metadata?: any }
): Promise<UserPublic> {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      fullName: data.fullName,
      avatarUrl: data.avatarUrl,
      metadata: data.metadata,
    },
  });
  
  return toPublicUser(user);
}

/**
 * Change password
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AuthError('User not found', 'USER_NOT_FOUND', 404);
  }
  
  // Verify current password
  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AuthError('Current password is incorrect', 'INVALID_PASSWORD', 400);
  }
  
  // Validate new password
  if (newPassword.length < 8) {
    throw new AuthError('Password must be at least 8 characters', 'WEAK_PASSWORD', 400);
  }
  
  // Update password
  const newHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });
  
  // Invalidate all refresh tokens (force re-login)
  await signOutAll(userId);
}

/**
 * Request password reset (generate reset token)
 */
export async function requestPasswordReset(email: string): Promise<string> {
  const user = await prisma.user.findUnique({ 
    where: { email: email.toLowerCase().trim() } 
  });
  
  if (!user) {
    // Don't reveal if user exists
    return crypto.randomBytes(32).toString('hex');
  }
  
  // Generate reset token (valid for 1 hour)
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenHash = await hashPassword(resetToken);
  
  // Store in user metadata (or you could use a separate table)
  await prisma.user.update({
    where: { id: user.id },
    data: {
      metadata: {
        ...user.metadata as object,
        passwordResetToken: resetTokenHash,
        passwordResetExpires: new Date(Date.now() + 3600000).toISOString(), // 1 hour
      },
    },
  });
  
  return resetToken;
}

/**
 * Reset password with token
 */
export async function resetPassword(
  email: string,
  token: string,
  newPassword: string
): Promise<void> {
  const user = await prisma.user.findUnique({ 
    where: { email: email.toLowerCase().trim() } 
  });
  
  if (!user) {
    throw new AuthError('Invalid or expired reset token', 'INVALID_TOKEN', 400);
  }
  
  const metadata = user.metadata as any;
  
  // Check if reset token exists and is valid
  if (!metadata?.passwordResetToken || !metadata?.passwordResetExpires) {
    throw new AuthError('Invalid or expired reset token', 'INVALID_TOKEN', 400);
  }
  
  // Check expiry
  if (new Date(metadata.passwordResetExpires) < new Date()) {
    throw new AuthError('Reset token has expired', 'TOKEN_EXPIRED', 400);
  }
  
  // Verify token
  const valid = await verifyPassword(token, metadata.passwordResetToken);
  if (!valid) {
    throw new AuthError('Invalid or expired reset token', 'INVALID_TOKEN', 400);
  }
  
  // Validate new password
  if (newPassword.length < 8) {
    throw new AuthError('Password must be at least 8 characters', 'WEAK_PASSWORD', 400);
  }
  
  // Update password and clear reset token
  const newHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: newHash,
      metadata: {
        ...metadata,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    },
  });
  
  // Invalidate all sessions
  await signOutAll(user.id);
}

/**
 * Store refresh token in database
 */
async function storeRefreshToken(
  userId: string,
  token: string,
  deviceInfo?: { userAgent?: string; ipAddress?: string }
): Promise<void> {
  // Calculate expiry from token
  const decoded = jwt.decode(token) as jwt.JwtPayload;
  const expiresAt = new Date((decoded.exp || 0) * 1000);
  
  await prisma.refreshToken.create({
    data: {
      token,
      userId,
      expiresAt,
      userAgent: deviceInfo?.userAgent,
      ipAddress: deviceInfo?.ipAddress,
    },
  });
  
  // Clean up expired tokens for this user
  await prisma.refreshToken.deleteMany({
    where: {
      userId,
      expiresAt: { lt: new Date() },
    },
  });
}

/**
 * Custom Auth Error class
 */
export class AuthError extends Error {
  code: string;
  statusCode: number;
  
  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
