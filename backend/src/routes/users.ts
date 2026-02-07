// Bloom Backend - Users Routes
import { Router, Response } from 'express';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Get user by ID (public profile)
router.get('/:id', (req, res: Response) => {
    try {
        const user = sqlite.prepare(`
      SELECT id, name, avatar, created_at
      FROM users WHERE id = ?
    `).get(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ success: false, error: 'Failed to get user' });
    }
});

// Get all users (admin only)
router.get('/', authenticate, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const offset = (page - 1) * pageSize;

        const users = sqlite.prepare(`
      SELECT id, email, name, phone, avatar, role, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(pageSize, offset);

        const total = (sqlite.prepare('SELECT COUNT(*) as count FROM users').get() as any).count;

        res.json({
            success: true,
            data: {
                items: users,
                total,
                page,
                pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, error: 'Failed to get users' });
    }
});

// Update user role (admin only)
router.put('/:id/role', authenticate, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { role } = req.body;
        const validRoles = ['user', 'store_owner', 'admin'];

        if (!role || !validRoles.includes(role)) {
            return res.status(400).json({ success: false, error: 'Invalid role' });
        }

        sqlite.prepare('UPDATE users SET role = ?, updated_at = ? WHERE id = ?')
            .run(role, new Date().toISOString(), req.params.id);

        res.json({ success: true, message: 'Role updated successfully' });
    } catch (error) {
        console.error('Update role error:', error);
        res.status(500).json({ success: false, error: 'Failed to update role' });
    }
});

export default router;
