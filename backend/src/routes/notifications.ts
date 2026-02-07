// Bloom Backend - Notifications Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get notifications
router.get('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const notifications = sqlite.prepare(`
      SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50
    `).all(req.userId) as any[];

        const unreadCount = (sqlite.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(req.userId) as any).count;

        res.json({
            success: true, data: {
                notifications: notifications.map(n => ({ ...n, isRead: !!n.is_read, data: n.data ? JSON.parse(n.data) : null })),
                unreadCount
            }
        });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get notifications' }); }
});

// Mark as read
router.put('/:id/read', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
        res.json({ success: true, message: 'Marked as read' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to update notification' }); }
});

// Mark all as read
router.put('/read-all', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.userId);
        res.json({ success: true, message: 'All marked as read' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to update notifications' }); }
});

// Delete notification
router.delete('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
        res.json({ success: true, message: 'Notification deleted' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to delete notification' }); }
});

// Clear all notifications
router.delete('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('DELETE FROM notifications WHERE user_id = ?').run(req.userId);
        res.json({ success: true, message: 'All notifications cleared' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to clear notifications' }); }
});

// Helper to create notification (internal use)
export function createNotification(userId: string, type: string, title: string, message: string, data?: object) {
    sqlite.prepare(`
    INSERT INTO notifications (id, user_id, type, title, message, data, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(uuid(), userId, type, title, message, data ? JSON.stringify(data) : null, new Date().toISOString());
}

export default router;
