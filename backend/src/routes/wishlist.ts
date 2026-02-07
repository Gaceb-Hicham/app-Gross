// Bloom Backend - Wishlist Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get wishlist
router.get('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const items = sqlite.prepare(`
      SELECT w.id, w.created_at, p.id as product_id, p.name, p.images, p.base_price, p.rating,
        s.name as store_name, s.id as store_id,
        (SELECT current_price FROM campaigns WHERE product_id = p.id AND status = 'active' LIMIT 1) as campaign_price
      FROM wishlists w JOIN products p ON w.product_id = p.id JOIN stores s ON p.store_id = s.id
      WHERE w.user_id = ? ORDER BY w.created_at DESC
    `).all(req.userId) as any[];

        res.json({
            success: true, data: items.map(i => ({
                id: i.id, productId: i.product_id, name: i.name,
                image: JSON.parse(i.images || '[]')[0], basePrice: i.base_price,
                campaignPrice: i.campaign_price, rating: i.rating,
                storeName: i.store_name, storeId: i.store_id, addedAt: i.created_at,
            }))
        });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get wishlist' }); }
});

// Add to wishlist
router.post('/:productId', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const existing = sqlite.prepare('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?').get(req.userId, req.params.productId);
        if (existing) return res.json({ success: true, message: 'Already in wishlist' });

        sqlite.prepare('INSERT INTO wishlists (id, user_id, product_id, created_at) VALUES (?, ?, ?, ?)').run(uuid(), req.userId, req.params.productId, new Date().toISOString());
        res.json({ success: true, message: 'Added to wishlist' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to add to wishlist' }); }
});

// Remove from wishlist
router.delete('/:productId', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?').run(req.userId, req.params.productId);
        res.json({ success: true, message: 'Removed from wishlist' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to remove from wishlist' }); }
});

// Check if product in wishlist
router.get('/check/:productId', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const exists = sqlite.prepare('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?').get(req.userId, req.params.productId);
        res.json({ success: true, data: { inWishlist: !!exists } });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to check wishlist' }); }
});

export default router;
