import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { sendError } from '../common/response';

export interface AuthPayload {
  userId: string;
  email: string;
  role: 'super_admin' | 'sub_admin' | 'student';
  allowedModules?: string[];
  otrNumber?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return sendError(res, 401, 'Authentication token required');
  }

  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as AuthPayload;
    req.user = decoded;
    return next();
  } catch {
    return sendError(res, 401, 'Invalid or expired authentication token');
  }
}

export function authorizeRoles(...roles: Array<'super_admin' | 'sub_admin' | 'student'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return sendError(res, 401, 'Unauthorized');
    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, 'Forbidden: insufficient role permissions');
    }
    return next();
  };
}

export function authorizeModule(moduleKey: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return sendError(res, 401, 'Unauthorized');
    if (req.user.role === 'super_admin') return next();
    if (req.user.role === 'sub_admin' && req.user.allowedModules?.includes(moduleKey)) {
      return next();
    }
    return sendError(res, 403, `Forbidden: missing access to module '${moduleKey}'`);
  };
}
