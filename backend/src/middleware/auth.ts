import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../services/auth.js';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

/**
 * Middleware to require authentication
 * Extracts and validates JWT from Authorization header
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Authorization header required',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  
  const token = authHeader.substring(7);
  const payload = verifyAccessToken(token);
  
  if (!payload) {
    res.status(401).json({
      error: 'Invalid or expired token',
      code: 'INVALID_TOKEN',
    });
    return;
  }
  
  req.user = payload;
  next();
}

/**
 * Middleware for optional authentication
 * Validates token if present, but doesn't require it
 */
export function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token);
    
    if (payload) {
      req.user = payload;
    }
  }
  
  next();
}

/**
 * Middleware to require specific user (self only)
 * Use after authMiddleware
 */
export function requireSelf(userIdParam: string = 'id') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const paramUserId = req.params[userIdParam];
    
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
        code: 'UNAUTHORIZED',
      });
      return;
    }
    
    if (paramUserId && paramUserId !== req.user.userId) {
      res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN',
      });
      return;
    }
    
    next();
  };
}
