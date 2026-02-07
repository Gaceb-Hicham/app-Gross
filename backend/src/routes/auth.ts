// Bloom Backend - Auth Routes
import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest, JWT_SECRET } from '../middleware/auth.js';

const router = Router();

// Register new user
router.post('/register', async (req, res: Response) => {
    try {
        const { email, password, name, phone } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ success: false, error: 'Email, password, and name are required' });
        }

        // Check if email exists
        const existing = sqlite.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
            return res.status(400).json({ success: false, error: 'Email already registered' });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);
        const id = uuid();
        const now = new Date().toISOString();

        // Create user
        sqlite.prepare(`
      INSERT INTO users (id, email, password_hash, name, phone, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'user', ?, ?)
    `).run(id, email, passwordHash, name, phone || null, now, now);

        // Generate token
        const token = jwt.sign({ userId: id, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            success: true,
            data: {
                user: { id, email, name, phone, role: 'user' },
                token,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, error: 'Registration failed' });
    }
});

// Login
router.post('/login', async (req, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Email and password are required' });
        }

        // Find user
        const user = sqlite.prepare(`
      SELECT id, email, password_hash, name, phone, avatar, role
      FROM users WHERE email = ?
    `).get(email) as any;

        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }

        // Verify password
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }

        // Generate token
        const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    phone: user.phone,
                    avatar: user.avatar,
                    role: user.role,
                },
                token,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, error: 'Login failed' });
    }
});

// Get current user
router.get('/me', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const user = sqlite.prepare(`
      SELECT id, email, name, phone, avatar, role, created_at
      FROM users WHERE id = ?
    `).get(req.userId) as any;

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        // If store owner, include store info
        let store = null;
        if (user.role === 'store_owner') {
            store = sqlite.prepare(`
        SELECT id, name, logo, is_verified
        FROM stores WHERE owner_id = ?
      `).get(req.userId);
        }

        res.json({
            success: true,
            data: { ...user, store },
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ success: false, error: 'Failed to get user' });
    }
});

// Update profile
router.put('/profile', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { name, phone, avatar } = req.body;
        const now = new Date().toISOString();

        sqlite.prepare(`
      UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), 
      avatar = COALESCE(?, avatar), updated_at = ? WHERE id = ?
    `).run(name || null, phone || null, avatar || null, now, req.userId);

        const user = sqlite.prepare(`
      SELECT id, email, name, phone, avatar, role
      FROM users WHERE id = ?
    `).get(req.userId);

        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, error: 'Failed to update profile' });
    }
});

// Change password
router.put('/password', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, error: 'Current and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
        }

        // Get current hash
        const user = sqlite.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.userId) as any;

        // Verify current password
        const valid = await bcrypt.compare(currentPassword, user.password_hash);
        if (!valid) {
            return res.status(401).json({ success: false, error: 'Current password is incorrect' });
        }

        // Update password
        const newHash = await bcrypt.hash(newPassword, 10);
        sqlite.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
            .run(newHash, new Date().toISOString(), req.userId);

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ success: false, error: 'Failed to change password' });
    }
});

// Logout (invalidate token - for future token blacklist implementation)
router.post('/logout', authenticate, (req: AuthRequest, res: Response) => {
    // In a production app, you'd add the token to a blacklist here
    res.json({ success: true, message: 'Logged out successfully' });
});

// Request password reset (simplified - in production would send email)
router.post('/forgot-password', (req, res: Response) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, error: 'Email is required' });
    }

    // Check if user exists
    const user = sqlite.prepare('SELECT id FROM users WHERE email = ?').get(email);

    // Always return success for security (don't reveal if email exists)
    res.json({
        success: true,
        message: 'If an account exists with this email, a reset link will be sent'
    });
});

// Delete account
router.delete('/account', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ success: false, error: 'Password is required to delete account' });
        }

        // Verify password
        const user = sqlite.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.userId) as any;
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ success: false, error: 'Password is incorrect' });
        }

        // Delete user data (cascade would handle this in production)
        sqlite.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.userId);
        sqlite.prepare('DELETE FROM wishlists WHERE user_id = ?').run(req.userId);
        sqlite.prepare('DELETE FROM addresses WHERE user_id = ?').run(req.userId);
        sqlite.prepare('DELETE FROM notifications WHERE user_id = ?').run(req.userId);
        sqlite.prepare('DELETE FROM store_followers WHERE user_id = ?').run(req.userId);
        sqlite.prepare('DELETE FROM users WHERE id = ?').run(req.userId);

        res.json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete account' });
    }
});

export default router;
