// Bloom Backend - Authentication Middleware
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { sqlite } from '../database/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'bloom-secret-key-2024';

export interface AuthRequest extends Request {
    userId?: string;
    userRole?: string;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'Authorization required' });
    }

    const token = authHeader.substring(7);

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
        req.userId = decoded.userId;
        req.userRole = decoded.role;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
}

export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
            req.userId = decoded.userId;
            req.userRole = decoded.role;
        } catch {
            // Token invalid, continue without auth
        }
    }
    next();
}

export function requireRole(...roles: string[]) {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.userRole || !roles.includes(req.userRole)) {
            return res.status(403).json({ success: false, error: 'Insufficient permissions' });
        }
        next();
    };
}

export function requireStoreOwner(req: AuthRequest, res: Response, next: NextFunction) {
    if (!req.userRole || !['store_owner', 'admin'].includes(req.userRole)) {
        return res.status(403).json({ success: false, error: 'Store owner access required' });
    }
    next();
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
    if (!req.userRole || req.userRole !== 'admin') {
        return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    next();
}

// Helper to get current user
export function getCurrentUser(userId: string) {
    return sqlite.prepare(`
    SELECT id, email, name, phone, avatar, role, created_at, updated_at
    FROM users WHERE id = ?
  `).get(userId);
}

export { JWT_SECRET };
