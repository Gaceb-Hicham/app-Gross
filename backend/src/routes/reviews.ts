// Bloom Backend - Reviews Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get product reviews
router.get('/product/:productId', (req, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 10;
        const offset = (page - 1) * pageSize;

        const reviews = sqlite.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ? ORDER BY r.created_at DESC LIMIT ? OFFSET ?
    `).all(req.params.productId, pageSize, offset) as any[];

        const stats = sqlite.prepare(`
      SELECT COUNT(*) as total, AVG(rating) as average FROM reviews WHERE product_id = ?
    `).get(req.params.productId) as any;

        res.json({
            success: true, data: {
                reviews: reviews.map(r => ({ id: r.id, rating: r.rating, comment: r.comment, createdAt: r.created_at, user: { name: r.user_name, avatar: r.user_avatar } })),
                total: stats.total, average: Math.round((stats.average || 0) * 10) / 10, page, pageSize
            }
        });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get reviews' }); }
});

// Add review
router.post('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { productId, orderId, rating, comment, images } = req.body;
        if (!productId || !rating) return res.status(400).json({ success: false, error: 'Product ID and rating required' });

        const existing = sqlite.prepare('SELECT id FROM reviews WHERE user_id = ? AND product_id = ?').get(req.userId, productId);
        if (existing) return res.status(400).json({ success: false, error: 'Already reviewed' });

        const now = new Date().toISOString();
        sqlite.prepare(`
      INSERT INTO reviews (id, user_id, product_id, order_id, rating, comment, images, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uuid(), req.userId, productId, orderId || null, rating, comment || null, images ? JSON.stringify(images) : null, now, now);

        // Update product rating
        const stats = sqlite.prepare('SELECT AVG(rating) as avg, COUNT(*) as count FROM reviews WHERE product_id = ?').get(productId) as any;
        sqlite.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(stats.avg, stats.count, productId);

        res.status(201).json({ success: true, message: 'Review added' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to add review' }); }
});

// Update review
router.put('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { rating, comment } = req.body;
        const review = sqlite.prepare('SELECT product_id FROM reviews WHERE id = ? AND user_id = ?').get(req.params.id, req.userId) as any;
        if (!review) return res.status(404).json({ success: false, error: 'Review not found' });

        sqlite.prepare('UPDATE reviews SET rating = COALESCE(?, rating), comment = COALESCE(?, comment), updated_at = ? WHERE id = ?').run(rating, comment, new Date().toISOString(), req.params.id);

        const stats = sqlite.prepare('SELECT AVG(rating) as avg FROM reviews WHERE product_id = ?').get(review.product_id) as any;
        sqlite.prepare('UPDATE products SET rating = ? WHERE id = ?').run(stats.avg, review.product_id);

        res.json({ success: true, message: 'Review updated' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to update review' }); }
});

// Delete review
router.delete('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const review = sqlite.prepare('SELECT product_id FROM reviews WHERE id = ? AND user_id = ?').get(req.params.id, req.userId) as any;
        if (!review) return res.status(404).json({ success: false, error: 'Review not found' });

        sqlite.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);

        const stats = sqlite.prepare('SELECT AVG(rating) as avg, COUNT(*) as count FROM reviews WHERE product_id = ?').get(review.product_id) as any;
        sqlite.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(stats.avg || 0, stats.count, review.product_id);

        res.json({ success: true, message: 'Review deleted' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to delete review' }); }
});

export default router;
