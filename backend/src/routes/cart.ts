// Bloom Backend - Cart Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get cart
router.get('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const items = sqlite.prepare(`
      SELECT ci.*, p.name as product_name, p.images as product_images, p.base_price, p.stock,
        s.id as store_id, s.name as store_name,
        c.current_price as campaign_price, c.status as campaign_status
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      JOIN stores s ON p.store_id = s.id
      LEFT JOIN campaigns c ON ci.campaign_id = c.id
      WHERE ci.user_id = ?
    `).all(req.userId) as any[];

        let subtotal = 0, discount = 0;
        const formattedItems = items.map(item => {
            const unitPrice = item.campaign_id && item.campaign_status === 'active' ? item.campaign_price : item.base_price;
            subtotal += item.base_price * item.quantity;
            discount += (item.base_price - unitPrice) * item.quantity;
            return {
                id: item.id, productId: item.product_id, productName: item.product_name,
                productImage: JSON.parse(item.product_images || '[]')[0],
                quantity: item.quantity, size: item.size, color: item.color,
                originalPrice: item.base_price, unitPrice, totalPrice: unitPrice * item.quantity,
                campaignId: item.campaign_id, inStock: item.stock >= item.quantity,
            };
        });

        const deliveryFee = subtotal - discount >= 100 ? 0 : 10;
        res.json({ success: true, data: { items: formattedItems, subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee } });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get cart' }); }
});

// Add to cart
router.post('/add', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { productId, campaignId, quantity = 1, size, color } = req.body;
        const product = sqlite.prepare('SELECT stock FROM products WHERE id = ?').get(productId) as any;
        if (!product) return res.status(404).json({ success: false, error: 'Product not found' });

        const existing = sqlite.prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND COALESCE(campaign_id, \'\') = COALESCE(?, \'\')').get(req.userId, productId, campaignId || '') as any;

        if (existing) {
            sqlite.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(existing.quantity + quantity, existing.id);
        } else {
            sqlite.prepare('INSERT INTO cart_items (id, user_id, product_id, campaign_id, quantity, size, color, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(uuid(), req.userId, productId, campaignId || null, quantity, size || null, color || null, new Date().toISOString());
        }
        res.json({ success: true, message: 'Added to cart' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to add to cart' }); }
});

// Update cart item
router.put('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { quantity } = req.body;
        if (quantity <= 0) {
            sqlite.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
        } else {
            sqlite.prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?').run(quantity, req.params.id, req.userId);
        }
        res.json({ success: true, message: 'Cart updated' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to update cart' }); }
});

// Remove from cart
router.delete('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
        res.json({ success: true, message: 'Item removed' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to remove item' }); }
});

// Clear cart
router.delete('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.userId);
        res.json({ success: true, message: 'Cart cleared' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to clear cart' }); }
});

export default router;
