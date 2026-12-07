import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { getDatabase } from './db.ts';
import { User, UserRole } from '../types/index.ts';

const JWT_SECRET = process.env.JWT_SECRET || process.env.FLASK_SECRET_KEY || 'edusphere-ai-secure-token-secret-2025';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export function signToken(user: User): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      institutionId: user.institutionId,
      studentId: user.studentId
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. No Bearer token provided.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid token.' });
    return;
  }

  const db = getDatabase();
  const user = db.users.find(u => u.id === payload.id);
  if (!user) {
    res.status(401).json({ error: 'Authenticated user no longer exists.' });
    return;
  }

  req.user = user;
  next();
}

export function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Forbidden: role '${req.user.role}' is not authorized. Required: ${allowedRoles.join(', ')}`
      });
      return;
    }

    next();
  };
}

/**
 * Checks whether the current user is authorized to view or manage the given student ID
 */
export function canAccessStudent(user: User, targetStudentId: string): { authorized: boolean; reason?: string } {
  const db = getDatabase();
  const targetStudent = db.students.find(s => s.id === targetStudentId);

  if (!targetStudent) {
    return { authorized: false, reason: 'Student not found.' };
  }

  // Cross-institution protection: teachers and admins cannot see students from another school
  if (user.role === 'teacher' || user.role === 'admin') {
    if (user.institutionId !== targetStudent.institutionId) {
      return { authorized: false, reason: 'Cross-institution access is strictly prohibited.' };
    }
    return { authorized: true };
  }

  // Student role: can only view own records
  if (user.role === 'student') {
    if (user.studentId === targetStudentId) {
      return { authorized: true };
    }
    return { authorized: false, reason: 'Students may only access their own profile.' };
  }

  // Parent role: can only view their registered child
  if (user.role === 'parent') {
    if (user.studentId === targetStudentId) {
      return { authorized: true };
    }
    return { authorized: false, reason: 'Parents may only access authorized student records for their child.' };
  }

  return { authorized: false, reason: 'Unauthorized.' };
}
